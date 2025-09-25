import React from 'react';

const ImagePlaceholder = ({ type = 'article', width = 400, height = 200, alt = '占位图片' }) => {
  const getImageUrl = () => {
    let url;
    
    switch(type) {
      case 'hero':
        url = `/images/hero-bg.jpg`;
        break;
      case 'social':
        url = `/images/hero-bg.jpg`; // Using the same hero image for social
        break;
      case 'article':
      default:
        // Randomly select one of the three article placeholder images
        const articleImages = [
          `/images/article-placeholder.jpg`,
          `/images/article-placeholder-2.jpg`,
          `/images/article-placeholder-3.jpg`
        ];
        url = articleImages[Math.floor(Math.random() * articleImages.length)];
        break;
    }
    
    return url;
  };

  return (
    <img
      src={getImageUrl()}
      alt={alt}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      onError={(e) => {
        // 如果图片加载失败，回退到备用图片
        if (type === 'hero') {
          e.target.src = `https://source.unsplash.com/1200x400/?knowledge,education,books,learning`;
        } else {
          e.target.src = `https://source.unsplash.com/${width}x${height}/?technology,business,education,learning`;
        }
      }}
    />
  );
};

export default ImagePlaceholder;