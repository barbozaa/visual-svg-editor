import * as vscode from 'vscode';
import * as path from 'path';
import { parseSvg, stringifySvg, updateNodeAttribute, deleteNode } from './svgParser';
import { optimizeSvg } from './optimizer';
import { convertToJSX } from './jsxConverter';
import { WebviewMessage, ExtensionMessage } from '../shared/types';

/**
 * Custom text editor provider for SVG files
 * Implements bidirectional sync between text document and webview UI
 */
export class SvgEditorProvider implements vscode.CustomTextEditorProvider {
  constructor(private readonly context: vscode.ExtensionContext) {}

  /**
   * Called when our custom editor is opened
   * @param _token - Cancellation token (unused but required by interface)
   */
  public async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    console.log('[SVG Editor] Opening file:', document.uri.fsPath);
    
    // Setup webview
    webviewPanel.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.file(path.join(this.context.extensionPath, 'dist')),
      ],
    };
    webviewPanel.webview.html = this.getHtmlForWebview(webviewPanel.webview);
    console.log('[SVG Editor] Webview HTML set');

    // Track if we're currently updating the document from the webview
    let isUpdatingFromWebview = false;
    let pendingUpdate: Promise<void> | null = null;

    /**
     * Send the current SVG to the webview
     */
    const updateWebview = async () => {
      if (isUpdatingFromWebview) {
        return; // Prevent feedback loop
      }

      try {
        console.log('[SVG Editor] Updating webview...');
        const svgContent = document.getText();
        console.log('[SVG Editor] Content length:', svgContent.length);
        
        const svgTree = await parseSvg(svgContent);
        console.log('[SVG Editor] Parsed successfully');

        const message: ExtensionMessage = {
          type: 'update',
          svgTree,
          rawSvg: svgContent,
        };

        webviewPanel.webview.postMessage(message);
        console.log('[SVG Editor] Message sent to webview');
      } catch (error) {
        console.error('[SVG Editor] Parse error:', error);
        vscode.window.showErrorMessage(
          `Failed to parse SVG: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    };

    /**
     * Update the document from the webview
     */
    const updateDocument = async (newContent: string) => {
      // Wait for any pending update to complete
      if (pendingUpdate) {
        await pendingUpdate;
      }

      isUpdatingFromWebview = true;

      pendingUpdate = (async () => {
        const edit = new vscode.WorkspaceEdit();
        const fullRange = new vscode.Range(
          document.positionAt(0),
          document.positionAt(document.getText().length)
        );

        edit.replace(document.uri, fullRange, newContent);
        await vscode.workspace.applyEdit(edit);
      })();

      await pendingUpdate;
      pendingUpdate = null;
      isUpdatingFromWebview = false;
    };

    /**
     * Handle messages from the webview
     */
    const messageHandler = webviewPanel.webview.onDidReceiveMessage(
      async (message: WebviewMessage) => {
        switch (message.type) {
          case 'ready':
            // Initial load
            await updateWebview();
            break;

          case 'updateAttribute':
            try {
              const svgContent = document.getText();
              const svgTree = await parseSvg(svgContent);
              const updatedTree = updateNodeAttribute(
                svgTree,
                message.nodeId,
                message.attribute,
                message.value
              );
              const newSvg = stringifySvg(updatedTree);
              await updateDocument(newSvg);
              
              // Immediately send updated tree to webview for hot reload
              const updatedMessage: ExtensionMessage = {
                type: 'update',
                svgTree: updatedTree,
                rawSvg: newSvg,
              };
              webviewPanel.webview.postMessage(updatedMessage);
            } catch (error) {
              vscode.window.showErrorMessage(
                `Failed to update attribute: ${error instanceof Error ? error.message : 'Unknown error'}`
              );
            }
            break;

          case 'deleteNode':
            try {
              const svgContent = document.getText();
              const svgTree = await parseSvg(svgContent);
              const updatedTree = deleteNode(svgTree, message.nodeId);
              const newSvg = stringifySvg(updatedTree);
              await updateDocument(newSvg);
            } catch (error) {
              vscode.window.showErrorMessage(
                `Failed to delete node: ${error instanceof Error ? error.message : 'Unknown error'}`
              );
            }
            break;

          case 'optimize':
            try {
              const svgContent = document.getText();
              const result = await optimizeSvg(svgContent);
              await updateDocument(result.optimized);

              // Parse and send the optimized result
              const svgTree = await parseSvg(result.optimized);
              const optimizeMessage: ExtensionMessage = {
                type: 'optimizeComplete',
                svgTree,
                rawSvg: result.optimized,
                savings: result.savings,
              };
              webviewPanel.webview.postMessage(optimizeMessage);

              vscode.window.showInformationMessage(
                `SVG optimized! Reduced by ${result.savings}% (${result.originalSize} → ${result.optimizedSize} bytes)`
              );
            } catch (error) {
              vscode.window.showErrorMessage(
                `Failed to optimize SVG: ${error instanceof Error ? error.message : 'Unknown error'}`
              );
            }
            break;

          case 'convertToJSX':
            try {
              const svgContent = document.getText();
              const jsx = convertToJSX(svgContent);

              // Copy to clipboard
              await vscode.env.clipboard.writeText(jsx);
              vscode.window.showInformationMessage('JSX copied to clipboard!');
            } catch (error) {
              vscode.window.showErrorMessage(
                `Failed to convert to JSX: ${error instanceof Error ? error.message : 'Unknown error'}`
              );
            }
            break;

          case 'updateSource':
            try {
              // Validate that it's valid SVG by parsing it
              await parseSvg(message.rawSvg);
              await updateDocument(message.rawSvg);
            } catch (error) {
              vscode.window.showErrorMessage(
                `Invalid SVG: ${error instanceof Error ? error.message : 'Unknown error'}`
              );
            }
            break;
        }
      }
    );

    /**
     * Listen for document changes from external sources
     * (git checkout, file save from another editor, etc.)
     */
    const changeDocumentSubscription = vscode.workspace.onDidChangeTextDocument(
      (e) => {
        if (e.document.uri.toString() === document.uri.toString()) {
          updateWebview();
        }
      }
    );

    // Clean up
    webviewPanel.onDidDispose(() => {
      messageHandler.dispose();
      changeDocumentSubscription.dispose();
    });
  }

  /**
   * Generate HTML for the webview
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'dist', 'webview', 'index.js'))
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'dist', 'webview', 'index.css'))
    );

    // Use a nonce for CSP
    const nonce = getNonce();

    console.log('[SVG Editor] Script URI:', scriptUri.toString());
    console.log('[SVG Editor] Style URI:', styleUri.toString());

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src ${webview.cspSource} 'unsafe-inline'; img-src ${webview.cspSource} data: https:; font-src ${webview.cspSource};">
  <link href="${styleUri}" rel="stylesheet">
  <title>SVG Editor</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
