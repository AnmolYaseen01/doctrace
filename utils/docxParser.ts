
import { DocMetadata } from '../types';

declare const JSZip: any;

export async function parseDocxMetadata(file: File): Promise<DocMetadata> {
  const zip = await JSZip.loadAsync(file);
  const metadata: DocMetadata = {};

  try {
    // 1. Core Properties
    const coreXml = await zip.file('docProps/core.xml')?.async('text');
    if (coreXml) {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(coreXml, 'text/xml');
      metadata.title = xmlDoc.getElementsByTagName('dc:title')[0]?.textContent || undefined;
      metadata.creator = xmlDoc.getElementsByTagName('dc:creator')[0]?.textContent || undefined;
      metadata.lastModifiedBy = xmlDoc.getElementsByTagName('cp:lastModifiedBy')[0]?.textContent || undefined;
      metadata.created = xmlDoc.getElementsByTagName('dcterms:created')[0]?.textContent || undefined;
      metadata.modified = xmlDoc.getElementsByTagName('dcterms:modified')[0]?.textContent || undefined;
      metadata.revision = xmlDoc.getElementsByTagName('cp:revision')[0]?.textContent || undefined;
    }

    // 2. Extended App Properties
    const appXml = await zip.file('docProps/app.xml')?.async('text');
    if (appXml) {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(appXml, 'text/xml');
      metadata.application = xmlDoc.getElementsByTagName('Application')[0]?.textContent || undefined;
      metadata.appVersion = xmlDoc.getElementsByTagName('AppVersion')[0]?.textContent || undefined;
      metadata.totalTime = xmlDoc.getElementsByTagName('TotalTime')[0]?.textContent || undefined;
      metadata.words = parseInt(xmlDoc.getElementsByTagName('Words')[0]?.textContent || '0');
      metadata.pages = parseInt(xmlDoc.getElementsByTagName('Pages')[0]?.textContent || '0');
      metadata.template = xmlDoc.getElementsByTagName('Template')[0]?.textContent || undefined;
      metadata.company = xmlDoc.getElementsByTagName('Company')[0]?.textContent || undefined;
      metadata.manager = xmlDoc.getElementsByTagName('Manager')[0]?.textContent || undefined;
    }

    // 3. Simple Text Extraction
    const contentXml = await zip.file('word/document.xml')?.async('text');
    if (contentXml) {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(contentXml, 'text/xml');
      const paragraphs = xmlDoc.getElementsByTagName('w:p');
      let fullText = '';
      for (let i = 0; i < Math.min(paragraphs.length, 500); i++) {
        fullText += paragraphs[i].textContent + '\n';
      }
      (metadata as any).textSnippet = fullText.slice(0, 15000);
    }

    // Generate a simple fingerprint from metadata string
    const metaStr = `${metadata.created}-${metadata.modified}-${metadata.revision}-${metadata.creator}`;
    metadata.fingerprint = btoa(metaStr).slice(0, 16).toUpperCase();

  } catch (error) {
    console.error('Forensic Extraction Error:', error);
  }

  return metadata;
}
