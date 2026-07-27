import { build } from 'esbuild';

const run = async () => {
    try {
        await build({
            entryPoints: ['src/main.jsx'],
            bundle: true,
            format: 'esm',
            external: ['react', 'react-dom', 'react-router-dom', 'react-bootstrap', 'react-icons', 'react-icons/*'],
            outfile: 'out.js',
            logLevel: 'info'
        });
        console.log("ESBuild succeeded.");
    } catch (e) {
        console.error("ESBuild failed:", e.message);
    }
}
run();
