package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"regexp"
	"strings"
	"time"
)

// Article 表示文章结构
type Article struct {
	Title    string `json:"title"`
	Content  string `json:"content"`
	Slug     string `json:"slug"`
	Category string `json:"category"`
	Tags     string `json:"tags"`
}

// APIResponse 表示API响应
type APIResponse struct {
	Success bool   `json:"success,omitempty"`
	Message string `json:"message,omitempty"`
	Error   string `json:"error,omitempty"`
}

// Config 应用配置
type Config struct {
	DeepSeekAPIKey string
	WebsiteAPIKey  string
	WebsiteURL     string
	Topic          string
	Count          int
}

func main() {
	var config Config

	// 从命令行参数获取配置
	flag.StringVar(&config.DeepSeekAPIKey, "deepseek-key", "sk-274121dde45f479d9fc6b7ba85a32ea9", "sk-274121dde45f479d9fc6b7ba85a32ea9")
	flag.StringVar(&config.WebsiteAPIKey, "website-key", "your-super-secret-api-key-here", "your-super-secret-api-key-here")
	flag.StringVar(&config.WebsiteURL, "website-url", "http://localhost:3000", "网站URL")
	flag.StringVar(&config.Topic, "topic", "八字算命", "文章主题")
	flag.IntVar(&config.Count, "count", 5, "要生成的文章数量")
	flag.Parse()

	if config.DeepSeekAPIKey == "" || config.WebsiteAPIKey == "" {
		log.Fatal("错误: 必须提供DeepSeek API密钥和网站API密钥")
	}

	fmt.Printf("开始自动发布文章系统\n")
	fmt.Printf("目标网站: %s\n", config.WebsiteURL)
	fmt.Printf("主题: %s\n", config.Topic)
	fmt.Printf("文章数量: %d\n\n", config.Count)

	// 生成并发布文章
	for i := 0; i < config.Count; i++ {
		fmt.Printf("正在生成第 %d 篇文章...\n", i+1)

		// 使用DeepSeek生成文章
		article, err := generateArticleWithDeepSeek(config.DeepSeekAPIKey, config.Topic)
		if err != nil {
			log.Printf("生成文章失败: %v", err)
			continue
		}

		// 发布文章
		err = publishArticle(config.WebsiteURL, config.WebsiteAPIKey, article)
		if err != nil {
			log.Printf("发布文章失败: %v", err)
			continue
		}

		fmt.Printf("成功发布文章: %s\n", article.Title)

		// 添加延迟以避免过于频繁的请求
		time.Sleep(2 * time.Second)
	}

	fmt.Println("\n自动发布完成！")
}

// DeepSeekRequest 表示DeepSeek API请求
type DeepSeekRequest struct {
	Model       string    `json:"model"`
	Messages    []Message `json:"messages"`
	Temperature float64   `json:"temperature"`
	MaxTokens   int       `json:"max_tokens"`
}

// Message 表示消息结构
type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// DeepSeekResponse 表示DeepSeek API响应
type DeepSeekResponse struct {
	ID      string   `json:"id"`
	Object  string   `json:"object"`
	Created int64    `json:"created"`
	Model   string   `json:"model"`
	Choices []Choice `json:"choices"`
	Usage   Usage    `json:"usage"`
}

// Choice 表示选项
type Choice struct {
	Index        int     `json:"index"`
	Message      Message `json:"message"`
	FinishReason string  `json:"finish_reason"`
}

// Usage 表示使用量
type Usage struct {
	PromptTokens     int `json:"prompt_tokens"`
	CompletionTokens int `json:"completion_tokens"`
	TotalTokens      int `json:"total_tokens"`
}

// generateArticleWithDeepSeek 使用DeepSeek API生成文章
func generateArticleWithDeepSeek(apiKey, topic string) (*Article, error) {
	// 准备生成文章的提示词
	prompt := fmt.Sprintf(`请写一篇关于%s的详细文章。文章应该包含以下部分：
1. 标题（简洁而吸引人）
2. 内容（至少800字，包含引言、主要内容和总结）

要求：
- 内容要专业、详细、有深度
- 使用中文写作
- 避免敏感内容
- 保持内容的准确性
- 文章内容要有价值和可读性

请直接提供文章内容，不要添加额外说明。`, topic)

	// 创建HTTP客户端
	client := &http.Client{
		Timeout: 120 * time.Second, // 增加超时时间
	}

	// 重试机制，最多重试3次
	var deepSeekResp DeepSeekResponse
	maxRetries := 3

	for attempt := 1; attempt <= maxRetries; attempt++ {
		// 创建DeepSeek API请求
		request := DeepSeekRequest{
			Model: "deepseek-chat", // DeepSeek的模型名称
			Messages: []Message{
				{
					Role:    "user",
					Content: prompt,
				},
			},
			Temperature: 0.7,
			MaxTokens:   2000,
		}

		// 将请求序列化为JSON
		jsonData, err := json.Marshal(request)
		if err != nil {
			return nil, fmt.Errorf("序列化DeepSeek请求失败: %v", err)
	}

		// 创建HTTP请求到DeepSeek API
		req, err := http.NewRequest("POST", "https://api.deepseek.com/chat/completions", bytes.NewBuffer(jsonData))
		if err != nil {
			return nil, fmt.Errorf("创建HTTP请求失败: %v", err)
		}

		// 设置请求头
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", fmt.Sprintf("Bearer %s", apiKey))

		// 发送请求
		resp, err := client.Do(req)
		if err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second) // 递增延迟
				continue
			}
			return nil, fmt.Errorf("发送HTTP请求到DeepSeek失败: %v", err)
		}
		defer resp.Body.Close()

		// 读取响应体
		body, err := io.ReadAll(resp.Body)
		if err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试读取响应失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return nil, fmt.Errorf("读取DeepSeek响应失败: %v", err)
		}

		// 检查响应状态
		if resp.StatusCode != 200 {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试API返回错误状态码 %d，正在重试...", attempt, resp.StatusCode)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return nil, fmt.Errorf("DeepSeek API返回错误状态码 %d，响应内容: %s", resp.StatusCode, string(body))
		}

		// 解析响应
		if err := json.Unmarshal(body, &deepSeekResp); err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试解析响应失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return nil, fmt.Errorf("解析DeepSeek响应失败: %v", err)
		}

		if len(deepSeekResp.Choices) == 0 {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试返回空结果，正在重试...", attempt)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return nil, fmt.Errorf("DeepSeek API返回空结果")
		}

		// 成功获取响应，跳出重试循环
		break
	}

	// 获取生成的内容
	content := deepSeekResp.Choices[0].Message.Content

	// 提取标题（假设第一行是标题）
	lines := strings.Split(content, "\n")
	var title string
	var actualContent string

	// 寻找标题，通常在内容中会有标题标识
	for i, line := range lines {
		trimmed := strings.TrimSpace(line)
		// 如果是标题行，可能包含特殊标记如#或空行后的第一行
		if len(trimmed) > 0 {
			title = trimmed
			actualContent = strings.Join(lines[i+1:], "\n")
			break
		}
	}

	// 清理标题，移除可能的markdown标记
	title = strings.TrimPrefix(title, "#")
	title = strings.TrimSpace(title)

	// 如果标题太长或包含不适当内容，使用主题作为标题
	if len(title) > 100 || title == "" {
		title = fmt.Sprintf("%s详解 - %d", topic, time.Now().Unix())
		actualContent = content
	}

	// 清理内容
	actualContent = strings.TrimSpace(actualContent)

	// 生成slug（URL友好格式）
	slug := createSlug(title)

	// 创建文章结构
	article := &Article{
		Title:    title,
		Content:  actualContent,
		Slug:     slug,
		Category: topic,
		Tags:     fmt.Sprintf("%s,命理,分析", topic),
	}

	return article, nil
}

// createSlug 创建URL友好的slug
func createSlug(title string) string {
	// 首先尝试将中文转换为拼音，如果无法转换则移除中文字符
	// 这里使用正则表达式只保留字母、数字、连字符和下划线
	reg := regexp.MustCompile("[^a-zA-Z0-9\\-\\_]+")
	
	// 将标题转换为小写并替换空格为连字符
	slug := strings.ToLower(title)
	slug = strings.ReplaceAll(slug, " ", "-")
	slug = strings.ReplaceAll(slug, ":", "")
	slug = strings.ReplaceAll(slug, "?", "")
	slug = strings.ReplaceAll(slug, "!", "")
	slug = strings.ReplaceAll(slug, "，", "-")
	slug = strings.ReplaceAll(slug, "？", "")
	slug = strings.ReplaceAll(slug, "！", "")
	slug = strings.ReplaceAll(slug, "\"", "")
	slug = strings.ReplaceAll(slug, "'", "")
	slug = strings.ReplaceAll(slug, "/", "")
	slug = strings.ReplaceAll(slug, "\\", "")
	slug = strings.ReplaceAll(slug, "。", "")
	slug = strings.ReplaceAll(slug, "（", "")
	slug = strings.ReplaceAll(slug, "）", "")
	slug = strings.ReplaceAll(slug, "(", "")
	slug = strings.ReplaceAll(slug, ")", "")
	
	// 使用正则表达式进一步清理，只保留字母、数字、连字符和下划线
	slug = reg.ReplaceAllString(slug, "")
	
	// 替换多个连字符为单个连字符
	slug = regexp.MustCompile("-+").ReplaceAllString(slug, "-")
	
	// 防止slug过长
	if len(slug) > 80 {
		slug = slug[:80]
	}
	
	// 确保slug不以连字符开头或结尾
	slug = strings.Trim(slug, "-_")
	
	// 如果处理后slug为空，生成一个基于时间戳的slug
	if slug == "" {
		slug = fmt.Sprintf("article-%d", time.Now().Unix())
	}

	return slug
}

// publishArticle 发布文章到网站
func publishArticle(websiteURL, apiKey string, article *Article) error {
	// 构建API端点URL
	apiURL := fmt.Sprintf("%s/api/articles", websiteURL)

	// 创建HTTP客户端
	client := &http.Client{Timeout: 30 * time.Second}

	// 重试机制，最多重试3次
	maxRetries := 3

	for attempt := 1; attempt <= maxRetries; attempt++ {
		// 将文章转换为JSON
		jsonData, err := json.Marshal(article)
		if err != nil {
			return fmt.Errorf("序列化文章数据失败: %v", err)
	}

		// 创建HTTP请求
		req, err := http.NewRequest("POST", apiURL, bytes.NewBuffer(jsonData))
		if err != nil {
			return fmt.Errorf("创建HTTP请求失败: %v", err)
		}

		// 设置请求头
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", fmt.Sprintf("Bearer %s", apiKey))

		// 发送请求
		resp, err := client.Do(req)
		if err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试发布文章失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second) // 递增延迟
				continue
			}
			return fmt.Errorf("发送HTTP请求失败: %v", err)
	}
		defer resp.Body.Close()

		// 读取响应体
		body, err := io.ReadAll(resp.Body)
		if err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试读取响应失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return fmt.Errorf("读取响应失败: %v", err)
		}

		// 检查响应状态
		if resp.StatusCode != 200 {
			var apiResp APIResponse
			if err := json.Unmarshal(body, &apiResp); err != nil {
				if attempt < maxRetries {
					log.Printf("第 %d 次尝试解析响应失败，正在重试... 错误: %v", attempt, err)
					time.Sleep(time.Duration(attempt) * time.Second)
					continue
				}
				return fmt.Errorf("API返回错误状态码 %d，响应内容: %s", resp.StatusCode, string(body))
			}
			if attempt < maxRetries && strings.Contains(apiResp.Error, "Invalid slug format") {
				// 如果是slug格式错误，可能是生成的slug有问题，尝试重新生成
				log.Printf("检测到slug格式错误，重新生成slug...")
				article.Slug = createSlug(fmt.Sprintf("%s-%d", article.Title, time.Now().UnixNano()))
				continue
			}
			return fmt.Errorf("API返回错误: %s - %s", apiResp.Error, apiResp.Message)
		}

		// 解析成功响应
	var apiResp APIResponse
		if err := json.Unmarshal(body, &apiResp); err != nil {
			if attempt < maxRetries {
				log.Printf("第 %d 次尝试解析响应失败，正在重试... 错误: %v", attempt, err)
				time.Sleep(time.Duration(attempt) * time.Second)
				continue
			}
			return fmt.Errorf("解析API响应失败: %v", err)
	}

		if !apiResp.Success {
			if attempt < maxRetries && strings.Contains(apiResp.Message, "Invalid slug format") {
				// 如果是slug格式错误，重新生成slug并重试
				log.Printf("检测到slug格式错误，重新生成slug...")
				article.Slug = createSlug(fmt.Sprintf("%s-%d", article.Title, time.Now().UnixNano()))
				continue
			}
			return fmt.Errorf("发布文章失败: %s", apiResp.Message)
	}

		// 成功发布，跳出重试循环
		return nil
	}

	return fmt.Errorf("发布文章失败，已达到最大重试次数")
}
