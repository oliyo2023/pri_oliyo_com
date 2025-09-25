// 测试API接口的简单脚本
const testData = {
  title: "测试文章 - 八字算命基础",
  content: `# 八字算命基础

八字算命，又称四柱预测，是中国古代命理学中最重要的方法之一。它以一个人出生的年、月、日、时为基础，排出四柱（年柱、月柱、日柱、时柱），每柱由天干和地支组成，共八个字，故称八字。

## 八字的基本构成

八字由年、月、日、时四柱组成，每柱包含一个天干和一个地支，总共八个字。天干有十个：甲、乙、丙、丁、戊、己、庚、辛、壬、癸。地支有十二个：子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥。

### 天干地支的五行属性

天干和地支都具有五行属性：
- 木：甲、乙、寅、卯
- 火：丙、丁、巳、午
- 土：戊、己、辰、戌、丑、未
- 金：庚、辛、申、酉
- 水：壬、癸、亥、子

## 八字分析方法

八字分析主要从以下几个方面进行：

1. 日主强弱：以日柱的天干（日主）为核心，分析其在整个八字中的强弱程度
2. 用神喜忌：根据日主的强弱和八字中各五行的力量对比，确定用神和忌神
3. 大运流年：结合大运和流年的干支，预测人生各个阶段的运势变化

## 实际应用

八字算命在现代主要用于了解个人的性格特点、事业方向、婚姻状况、健康趋势等方面，为人生决策提供参考。

结语：八字算命是中国传统文化的重要组成部分，体现了古人对自然规律和人生规律的深刻洞察。`,
  slug: "bazi-basic-test",
  category: "八字算命",
  tags: "八字,命理,传统文化"
};

// 发送测试请求
async function testAPI() {
  try {
    const response = await fetch('/api/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.API_KEY || 'your-api-key-here'}`
      },
      body: JSON.stringify(testData)
    });

    const result = await response.json();
    console.log('API Response:', result);
  } catch (error) {
    console.error('Error testing API:', error);
  }
}

console.log('测试数据:', testData);
console.log('如果在浏览器中运行，需要将Authorization头中的API密钥替换为实际值');