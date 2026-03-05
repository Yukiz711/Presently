// Birthday-themed preset images from Unsplash
export const BIRTHDAY_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d',
    label: '🎂 生日蛋糕',
  },
  {
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d',
    label: '🎈 气球',
  },
  {
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176',
    label: '🎊 彩纸',
  },
  {
    url: 'https://images.unsplash.com/photo-1549488344-cbb6c34cf08b',
    label: '🎁 礼物盒',
  },
  {
    url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3',
    label: '🎉 派对',
  },
  {
    url: 'https://images.unsplash.com/photo-1486427944344-6eb526d0bd8d',
    label: '🧁 杯子蛋糕',
  },
  {
    url: 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9',
    label: '🎇 烟花',
  },
  {
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee',
    label: '🌹 鲜花',
  },
];

/** Get a thumbnail URL for a preset image */
export const getThumbUrl = (index: number): string => {
  const img = BIRTHDAY_IMAGES[index] || BIRTHDAY_IMAGES[0];
  return `${img.url}?w=200&h=200&fit=crop&q=80`;
};

/** Get a full-size URL for a preset image */
export const getFullUrl = (index: number): string => {
  const img = BIRTHDAY_IMAGES[index] || BIRTHDAY_IMAGES[0];
  return `${img.url}?w=800&h=1000&fit=crop&q=80`;
};

/** Compress an uploaded image file to a reasonable base64 data URL */
export const compressImage = (file: File, maxWidth = 600, maxHeight = 750, quality = 0.6): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;

        // Scale down proportionally
        if (w > maxWidth) {
          h = (h * maxWidth) / w;
          w = maxWidth;
        }
        if (h > maxHeight) {
          w = (w * maxHeight) / h;
          h = maxHeight;
        }

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Canvas not supported')); return; }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
};

/** Re-compress a data URL to a smaller size suitable for URL sharing */
export const compressDataUrlForShare = (dataUrl: string, maxWidth = 200, maxHeight = 250, quality = 0.35): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;

      if (w > maxWidth) {
        h = (h * maxWidth) / w;
        w = maxWidth;
      }
      if (h > maxHeight) {
        w = (w * maxHeight) / h;
        h = maxHeight;
      }

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('Canvas not supported')); return; }
      ctx.drawImage(img, 0, 0, w, h);
      // Return only the base64 part (strip data:image/jpeg;base64, prefix)
      const full = canvas.toDataURL('image/jpeg', quality);
      resolve(full);
    };
    img.onerror = () => reject(new Error('Image compress failed'));
    img.src = dataUrl;
  });
};
