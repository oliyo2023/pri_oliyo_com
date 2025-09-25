import '../styles/globals.css';
import Head from 'next/head';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>流年观 - 观自在，见流年</title>
        <meta name="description" content="一个记录生活、分享感悟的个人空间" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="keywords" content="流年观,博客,个人网站,生活,感悟,技术" />
        <meta name="author" content="流年观" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="流年观 - 观自在，见流年" />
        <meta property="og:description" content="一个记录生活、分享感悟的个人空间" />
        <meta property="og:site_name" content="流年观" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="流年观 - 观自在，见流年" />
        <meta property="twitter:description" content="一个记录生活、分享感悟的个人空间" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;