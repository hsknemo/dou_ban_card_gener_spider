const cheerio = require('cheerio');
const inquirer = require('inquirer')
const fetch = require('node-fetch')
const prompt = inquirer.createPromptModule();
const fs = require('fs');
const path = require('path')
const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
const Template = require('./template')
const questions = [
  {
    type: 'input',
    name: 'db_movie_id',
    message: '请输入豆瓣电影id',
    default: ''
  },
];
// prompt(questions).then(answers => {
//     console.log();
//     if (!answers.db_movie_id) {
//         return
//     }
// });


const hasFile = (filePath) => {
  return fs.existsSync(filePath)
}

const getFileContent = async (filePath) => {
  if (!hasFile(filePath)) {
    return null
  }
  return fs.readFileSync(filePath, 'utf-8')
}

// 获取电影信息根据豆瓣id
const get_movie_from_id = async (id, url) => {
  // 文件保存路径
  const moviePath = path.join(__dirname, `/movie/${id}.html`)

  // 判断文件是否存在， 存在则返回文件内容减少对源网站请求
  if (hasFile(moviePath)) {
    return await getFileContent(moviePath)
  }

  const res = await fetch(url, {
    headers: {
      'User-Agent': userAgent
    }
  })
  const text = await res.text()

  // 没有则保存文件后续再操作
  fs.writeFileSync(moviePath, text, 'utf-8')
  return text
}

const debugContent = content => {
  fs.writeFileSync('./test.txt', content, 'utf-8')
}

// 从页面中提取电影信息
const extract_movie_info = (movieHtmlStr) => {
  let $ = cheerio.load(movieHtmlStr)
  // 标题
  let title = $('#wrapper #content h1').text().replace(/\s/g, '')
  // 内容区域
  let infos = $('#wrapper .article .subjectwrap .subject').find('#info')

  let infoContent = infos.text()
  let tempArray = infoContent.split('\n')
  // 处理数据剔除空格 影片主演及其他介绍
  let articleKv = {}
  tempArray
    .filter(item => item)
    .map(item => item.replace(/\s/g, ''))
    .filter(item => item)
    .forEach(item => {
      // 组成key value 格式
      articleKv[item.split(':')[0]] = item.split(':')[1]
    })
  // 剧情简介
  let desc = $('#link-report-intra .all')
    .text()
    .trim()
    .split('\n')
    .filter(item => item)
    .map(item => item.replace(/\s/g, ''))
    .join('<br />')
  articleKv.剧情简介 = desc
  articleKv.影片名称 = title
  articleKv.评分 = $('.rating_num').text().trim().replace(/\s/, '') || '暂无评分'
  articleKv.影片海报 = $('.nbgnbg').find('img').attr('src')
  return articleKv
}

/**
 *
 * @param moveInfo
 */
const generate_moive_card_html = moveInfo => {
  // 生成卡片
  let template = new Template(moveInfo)
  template.save(moveInfo.id)
}

const generate_info = (info) => {
  const cardDataPath = path.join(__dirname, `/cardData/${info.影片名称}.txt`)

  fs.writeFileSync(cardDataPath, JSON.stringify(info, null, 2), "utf-8")

  console.log(`数据采集完成:${info.影片名称}`)

  generate_moive_card_html(info)
}

const __main = async () => {
  var id = `1292052`
  var url = `https://movie.douban.com/subject/${id}/`
  const movie_html = await get_movie_from_id(id, url)
  let moiveInfo = extract_movie_info(movie_html)
  moiveInfo.id = id
  moiveInfo.影片地址 = url
  generate_info(moiveInfo)
}

__main()
