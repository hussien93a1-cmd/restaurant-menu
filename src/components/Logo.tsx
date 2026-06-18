import React from 'react';

export default function Logo({ className = "" }: { className?: string }) {
  // To use the uploaded image, we reference it from the public folder.
  // The user needs to upload the image to the 'public' folder and name it 'logo.png'
  return (
    <img 
      src="/logo.png" 
      alt="كباب الديرة" 
      className={`object-contain rounded-full shadow-lg bg-white ${className}`} 
      onError={(e) => {
        // Fallback placeholder if the image is not uploaded yet
        (e.target as HTMLImageElement).src = 'https://placehold.co/400x400/ffffff/5A2C18?text=KABAB+AL+DEERA';
      }}
    />
  );
}
