import esbuild from 'esbuild';
import fs from 'fs';

const isWatch = process.argv.includes('--watch');

// Build the plugin sandbox code
const codeBuild = {
  entryPoints: ['src/code.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  target: 'es2020',
  format: 'cjs',
  minify: !isWatch,
  sourcemap: false,
};

// Build the UI script
const uiBuild = {
  entryPoints: ['src/ui.ts'],
  bundle: true,
  outfile: 'dist/ui.js',
  target: 'es2020',
  format: 'iife',
  minify: !isWatch,
  sourcemap: false,
};

/**
 * Assembles dist/ui.html by reading src/ui.html and inlining
 * the compiled ui.js and ui.css into it.
 */
function assembleUI() {
  const htmlTemplate = fs.readFileSync('src/ui.html', 'utf8');
  const css = fs.readFileSync('src/ui.css', 'utf8');
  const js = fs.readFileSync('dist/ui.js', 'utf8');

  const assembled = htmlTemplate
    .replace(
      '<link rel="stylesheet" href="ui.css">',
      () => `<style>${css}</style>`
    )
    .replace(
      '<script src="ui.js"></script>',
      () => `<script>${js}</script>`
    );

  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/ui.html', assembled, 'utf8');
  console.log('  ✔ dist/ui.html assembled');
}

async function build() {
  console.log(isWatch ? '👀 Watching...' : '🔨 Building...');

  if (isWatch) {
    const codeCtx = await esbuild.context(codeBuild);
    const uiCtx = await esbuild.context(uiBuild);

    await codeCtx.watch();
    await uiCtx.watch();

    // Initial build + assemble
    await codeCtx.rebuild();
    await uiCtx.rebuild();
    assembleUI();

    // Watch source files for HTML/CSS changes
    let chokidar = null;
    try {
      const chokidarMod = await import('chokidar');
      chokidar = chokidarMod.default || chokidarMod;
    } catch {
      chokidar = null;
    }

    if (chokidar) {
      chokidar.watch(['src/ui.html', 'src/ui.css']).on('change', () => {
        console.log('  ↻ Reassembling UI...');
        assembleUI();
      });
    } else {
      console.log('  ℹ Install chokidar for HTML/CSS watch: npm i -D chokidar');
    }

    console.log('  Watching for changes...');
  } else {
    await esbuild.build(codeBuild);
    console.log('  ✔ dist/code.js');
    await esbuild.build(uiBuild);
    console.log('  ✔ dist/ui.js');
    assembleUI();
    console.log('✅ Build complete.');
  }
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
