import { useMemo, memo } from "react";

interface SitePreviewProps {
  content: {
    title: string;
    tagline: string;
    blocks: Array<{
      id: string;
      type: 'text' | 'image' | 'button' | 'gallery' | 'form';
      content: any;
      styles: any;
    }>;
    seoTitle: string;
    seoDescription: string;
    styles: {
      primaryColor: string;
      secondaryColor: string;
      fontFamily: string;
    };
  };
}

function SitePreview({ content }: SitePreviewProps) {
  const previewHTML = useMemo(() => {
    const blocksHTML = (content.blocks || []).map(block => {
      switch (block.type) {
        case 'text':
          const Tag = block.content.tag || 'p';
          return `<${Tag} class="text-${block.styles.fontSize} text-${block.styles.color} text-${block.styles.textAlign} mb-4">${block.content.text}</${Tag}>`;
        case 'image':
          return `<img src="${block.content.src}" alt="${block.content.alt}" class="w-${block.styles.width} h-${block.styles.height} object-${block.styles.objectFit} mb-4">`;
        case 'button':
          return `<a href="${block.content.link}" class="inline-block bg-${block.styles.bgColor} text-${block.styles.textColor} px-${block.styles.padding} py-${block.styles.padding} rounded-lg hover:opacity-90 mb-4">${block.content.text}</a>`;
        case 'gallery':
          return `<div class="grid grid-cols-2 gap-4 mb-4">${(block.content.images || []).map((img: string) => `<img src="${img}" class="w-full h-32 object-cover rounded">`).join('')}</div>`;
        case 'form':
          const fields = block.content.fields || [];
          const fieldsHTML = fields.map((field: any) => `
            <div class="mb-4">
              <label class="block text-sm font-medium mb-2">${field.label}</label>
              <input type="${field.type}" class="w-full p-3 border rounded-lg" ${field.required ? 'required' : ''}>
            </div>
          `).join('');
          return `<form class="max-w-md">${fieldsHTML}<button type="submit" class="w-full bg-blue-600 text-white p-3 rounded-lg">Envoyer</button></form>`;
        default:
          return '';
      }
    }).join('\n');

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.seoTitle}</title>
    <meta name="description" content="${content.seoDescription}">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: '${content.styles.fontFamily}', sans-serif; }
        :root {
            --primary: ${content.styles.primaryColor};
            --secondary: ${content.styles.secondaryColor};
        }
    </style>
</head>
<body class="bg-white">
    <div class="container mx-auto px-4 py-8">
        ${blocksHTML}
    </div>
</body>
</html>`;
  }, [content]);

  return (
    <iframe
      srcDoc={previewHTML}
      className="w-full h-full border-0"
      title="Site Preview"
      data-testid="site-preview-iframe"
    />
  );
}

export default memo(SitePreview);
