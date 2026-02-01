import { optimize, Config } from 'svgo';

/**
 * SVGO configuration - safe defaults with multipass optimization
 */
const svgoConfig: Config = {
  multipass: true,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Don't remove viewBox - critical for scaling
          removeViewBox: false,
          // Don't merge paths - makes editing harder
          mergePaths: false,
          // Keep IDs for inspector functionality
          cleanupIds: false,
        },
      },
    },
    // Remove unnecessary attributes
    'removeEmptyAttrs',
    'removeEmptyContainers',
    // Minify styles
    'minifyStyles',
    // Round numbers to reduce file size
    {
      name: 'cleanupNumericValues',
      params: {
        floatPrecision: 2,
      },
    },
  ],
};

/**
 * Optimize SVG content using SVGO
 * Returns optimized SVG and size savings percentage
 */
export async function optimizeSvg(svgContent: string): Promise<{
  optimized: string;
  originalSize: number;
  optimizedSize: number;
  savings: number;
}> {
  const originalSize = Buffer.byteLength(svgContent, 'utf8');
  
  const result = optimize(svgContent, svgoConfig);
  const optimized = result.data;
  const optimizedSize = Buffer.byteLength(optimized, 'utf8');
  const savings = Math.round(((originalSize - optimizedSize) / originalSize) * 100);
  
  return {
    optimized,
    originalSize,
    optimizedSize,
    savings,
  };
}
