import * as vscode from 'vscode';
import { SvgEditorProvider } from './svgEditorProvider';

export function activate(context: vscode.ExtensionContext) {
  // Register the custom text editor provider
  const provider = new SvgEditorProvider(context);
  const registration = vscode.window.registerCustomEditorProvider(
    'svgEditor.editor',
    provider,
    {
      webviewOptions: {
        retainContextWhenHidden: true,
        enableFindWidget: true, // Enable Ctrl+F in webview
      },
      supportsMultipleEditorsPerDocument: false,
    }
  );

  context.subscriptions.push(registration);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('svgEditor.optimizeSVG', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || !editor.document.fileName.endsWith('.svg')) {
        vscode.window.showErrorMessage('Please open an SVG file first');
        return;
      }

      // This command will be handled by the webview
      vscode.window.showInformationMessage('Open the file with SVG Editor to optimize');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('svgEditor.convertToJSX', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || !editor.document.fileName.endsWith('.svg')) {
        vscode.window.showErrorMessage('Please open an SVG file first');
        return;
      }

      vscode.window.showInformationMessage('Open the file with SVG Editor to convert to JSX');
    })
  );

  console.log('SVG Editor extension activated');
}

export function deactivate() {
  console.log('SVG Editor extension deactivated');
}
