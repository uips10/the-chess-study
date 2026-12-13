import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distHtmlPath = path.join(root, 'dist', 'index.html');
const docsDir = path.join(root, 'docs');
const docsHtmlPath = path.join(docsDir, 'index.html');
const artifactHtmlPath =
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8928b2e6-8d8f-4e92-88e9-e16edecb1b3e/the_chess_study.html';

let html = fs.readFileSync(distHtmlPath, 'utf8');

// Extract the single inlined <script> block safely without regex replacement patterns
const openMatch = html.match(/<script\b[^>]*>/i);
if (!openMatch) throw new Error('Could not find inlined <script> opening tag');
const openStart = openMatch.index;
const openEnd = openStart + openMatch[0].length;
const closeStart = html.indexOf('</script>', openEnd);
if (closeStart === -1) throw new Error('Could not find matching </script> closing tag');

const jsCode = html.slice(openEnd, closeStart);

// Strictly verify JavaScript syntax before writing anything!
new Function(jsCode);

// Remove original script tag from <head> and append classic <script> cleanly before </body>
const withoutScript = html.slice(0, openStart) + html.slice(closeStart + '</script>'.length);
const bodyCloseIdx = withoutScript.lastIndexOf('</body>');
if (bodyCloseIdx === -1) throw new Error('Missing </body> tag');

const finalDocsHtml =
  withoutScript.slice(0, bodyCloseIdx) +
  '<script>\n' +
  jsCode +
  '\n</script>\n' +
  withoutScript.slice(bodyCloseIdx);

// Double-check the final output's extracted script parses with zero errors!
const verifyStart = finalDocsHtml.indexOf('<script>\n') + '<script>\n'.length;
const verifyEnd = finalDocsHtml.lastIndexOf('\n</script>');
new Function(finalDocsHtml.slice(verifyStart, verifyEnd));

fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');
fs.writeFileSync(docsHtmlPath, finalDocsHtml, 'utf8');

// Also write CSP-clean standalone artifact HTML (no external font links)
const finalArtifactHtml = finalDocsHtml
  .replace(/<link[^>]*fonts\.google[^>]*>/gi, '')
  .replace(/<link[^>]*fonts\.gstatic[^>]*>/gi, '');

// Verify artifact script too
const artStart = finalArtifactHtml.indexOf('<script>\n') + '<script>\n'.length;
const artEnd = finalArtifactHtml.lastIndexOf('\n</script>');
new Function(finalArtifactHtml.slice(artStart, artEnd));

if (fs.existsSync(path.dirname(artifactHtmlPath))) {
  fs.writeFileSync(artifactHtmlPath, finalArtifactHtml, 'utf8');
}

console.log(`Verified & packaged docs/index.html (${finalDocsHtml.length} bytes) — JS parse OK!`);
