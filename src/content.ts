export type Lang = 'zh' | 'en';
export const copy = {
 zh:{work:'作品',about:'关于',contact:'联系',tagline:['用 AI，','把想法做出来。'],role:'独立 AI 创作者',medium:'网站、影像与设计',explore:'探索作品',selected:'创作，持续发生。',pending:'更多作品整理中',note:'一些想法，正在成为可以体验的东西。',aboutTitle:['从一个念头，','到一个作品。'],aboutBody:'我是 Victkk。我用 AI 做网站、制作视频，也探索设计。这里记录想法变成作品的过程。',footer:'聊聊想法。',contactSoon:'联系方式即将开放',back:'返回作品',next:'下一个方向',draft:'内容待补充',draftText:'这个方向的作品正在整理中。',all:'查看全部作品',skip:'跳过开场',replay:'重播问候',made:'保持好奇，持续创作。',detail:'查看创作方向',hint:'移动光标，发现细节',privacy:'公开联系方式确认后将在这里显示。'},
 en:{work:'Work',about:'About',contact:'Contact',tagline:['Ideas into','things.'],role:'Independent AI creator',medium:'Websites, films & design',explore:'Explore work',selected:'Always in the making.',pending:'More work in progress',note:'Turning curiosity into things you can experience.',aboutTitle:['A thought.','Then a thing.'],aboutBody:'I’m Victkk. I build websites, make videos, and explore design with AI. This is a space for the things that take shape along the way.',footer:'Let’s talk ideas.',contactSoon:'Contact coming soon',back:'Back to work',next:'Next direction',draft:'Work coming soon',draftText:'Work in this area is being prepared.',all:'Explore all work',skip:'Skip intro',replay:'Replay greeting',made:'Stay curious. Keep making.',detail:'Explore this direction',hint:'Move to discover the details',privacy:'A public contact address will appear here once confirmed.'}
};
export const projects = [
 {id:'web',name:{zh:'附近机会雷达',en:'Nearby Social Radar'},type:'Website · Product',caption:{zh:'让附近的活动，更容易被发现。',en:'Making nearby activities easier to discover.'},kind:'web'},
 {id:'frame',name:{zh:'Frame 观影指南',en:'Frame Film Guide'},type:'Website · Guide',caption:{zh:'看球、看剧的内容指南。',en:'A guide to sports and screen entertainment.'},kind:'frame'},
 {id:'film',name:{zh:'画面之外',en:'Beyond the frame'},type:'Film & motion',caption:{zh:'用影像，表达另一种可能。',en:'Another way to see a possibility.'},kind:'film'},
 {id:'design',name:{zh:'形状与想象',en:'Form & possibility'},type:'Visual design',caption:{zh:'在形式与细节之间，继续探索。',en:'An ongoing exploration of form and detail.'},kind:'design'}
] as const;
