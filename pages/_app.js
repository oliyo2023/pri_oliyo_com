import '../styles/globals.css';
import Head from 'next/head';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>知识库 - 现代化文章管理系统</title>
        <meta name="description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="keywords" content="知识库,文章管理,博客,文档,技术文章" />
        <meta name="author" content="知识库系统" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="知识库 - 现代化文章管理系统" />
        <meta property="og:description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能" />
        <meta property="og:site_name" content="知识库" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="知识库 - 现代化文章管理系统" />
        <meta property="twitter:description" content="一个现代化的文章管理系统，支持文章创建、编辑、查看等功能" />

        {/* 字体 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />

        {/* Favicon */}
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;