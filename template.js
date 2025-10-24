const fs = require('fs')
const path = require('path')

class Template {
  constructor(args = {}) {
    for (const argsKey in args) {
      this[argsKey] = args[argsKey]
    }
  }

  getTag() {
    let type = this.类型.split('/')
    return type.map(item => {
      return `<span class="tag">${item}</span>`
    }).join('')
  }

  getTemplate() {
    let data = this
    console.log(data)
    let tagStr = this.getTag()
    return `
      <div class="db_card_container">
        <img src="${data.影片海报}" alt="">
        <div class="db_card_info">
            <div class="top">
                <h3><a target="_blank" href="${data.影片地址}">${ data.影片名称 }</a></h3>
                <div class="rate_area">
                    <div class="db_rate">
                    </div>
                    <div class="db_rate_num">${ data.评分 } </div>
                </div>
            </div>
            <div class="mid">
                <div class="t_info">
                    <span class="time">${ data.上映日期 }</span>
                    <span>${ data.导演 }</span>
                </div>
                <div class="t_info">
                    <span>${ data.主演 }</span>
                </div>
                <div class="tags">
                    ${ tagStr }
                </div>
                <div class="desc" title="${ data.剧情简介 }">
                    ${ data.剧情简介 }
                </div>
            </div>
        </div>
    </div>
    `
  }

  save(cardNumber) {
    let pat = path.join(__dirname, `/moiveCard/${cardNumber}.html`)
    fs.writeFileSync(pat, this.getTemplate(), 'utf-8')
    console.log(`卡片生成成功: ${cardNumber}.html`, pat)
  }
}

module.exports = Template
