'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownPreviewProps {
  content: string;
}

const VideoRenderer = ({ src }: { src: string }) => {
  const isYoutube = src.includes('youtube.com') || src.includes('youtu.be');

  if (isYoutube) {
    const videoId = src.includes('v=')
      ? src.split('v=')[1].split('&')[0]
      : src.split('/').pop();
    return (
      <div className="aspect-video my-4">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          className="w-full h-full rounded-lg"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <video controls className="w-full max-h-[500px] my-4 rounded-lg">
      <source src={src} />
      Your browser does not support the video tag.
    </video>
  );
};

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => {
            const source = typeof src === 'string' ? src : '';
            if (source.match(/\.(mp4|webm|ogg)$/) || source.includes('youtube.com') || source.includes('youtu.be')) {
              return <VideoRenderer src={source} />;
            }
            return (
              <img
                src={source}
                alt={alt}
                className="max-w-full h-auto rounded-lg my-4 shadow-sm"
                onError={(e) => {
                  // Fallback for video links that don't end in typical extensions
                  if (source) {
                     const target = e.target as HTMLImageElement;
                     target.style.display = 'none';
                     const video = document.createElement('video');
                     video.src = source;
                     video.controls = true;
                     video.className = "w-full max-h-[500px] my-4 rounded-lg";
                     target.parentNode?.insertBefore(video, target.nextSibling);
                  }
                }}
              />
            );
          },
          a: ({ href, children }) => {
            const source = typeof href === 'string' ? href : '';
            // Check if it's a video link
            if (source.match(/\.(mp4|webm|ogg)$/) || source.includes('youtube.com') || source.includes('youtu.be')) {
               return <VideoRenderer src={source} />;
            }
            return <a href={source} className="text-blue-600 hover:underline">{children}</a>;
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
