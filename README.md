# Wiki 实用组件工作原理详解

本文档详细解释了两个 Wiki 实用组件的工作原理：主页动画按钮和侧边栏高亮。

## 1. 主页动画按钮

### 1.1 HTML结构设计
```html
<div class="breathing-button-container">
    <!-- 呼吸灯图片 -->
    <img src="breathing-light.svg" alt="呼吸灯" class="breathing-light">
    <!-- 按钮图片 -->
    <img src="button.svg" alt="按钮" class="button-image">
    <!-- 点击提示 -->
    <div class="click-to-go">Click to go</div>
</div>
```

**设计思路**：
- 使用相对定位的容器包裹所有元素
- 呼吸灯图片使用绝对定位，位于底层（z-index: 1）
- 按钮图片使用相对定位，位于中间层（z-index: 2）
- 提示文字使用绝对定位，位于顶层（z-index: 3）

### 1.2 CSS动画实现

**呼吸灯效果**：
```css
.breathing-light {
    animation: breathing 2s ease-in-out infinite;
}

@keyframes breathing {
    0% {
        opacity: 0.3;
        transform: translate(-50%, -50%) scale(1);
    }
    50% {
        opacity: 0.8;
        transform: translate(-50%, -50%) scale(1.1);
    }
    100% {
        opacity: 0.3;
        transform: translate(-50%, -50%) scale(1);
    }
}
```

**工作原理**：
- 使用 `@keyframes` 定义名为 `breathing` 的动画
- 动画周期为2秒，使用 `ease-in-out` 缓动函数
- 通过改变 `opacity`（透明度）和 `transform: scale()`（缩放）属性实现呼吸效果
- `infinite` 关键字使动画无限循环

**悬停效果**：
```css
.breathing-button-container:hover .button-image {
    transform: scale(1.05);
}

.click-to-go {
    opacity: 0;
    transition: opacity 0.3s ease;
}

.breathing-button-container:hover .click-to-go {
    opacity: 1;
}
```

**工作原理**：
- 使用 CSS `:hover` 伪类监听鼠标悬停事件
- 按钮图片悬停时轻微放大（1.05倍），增强交互感
- 提示文字默认透明（opacity: 0），悬停时渐变为不透明（opacity: 1）
- 使用 `transition` 属性实现平滑过渡效果

### 1.3 JavaScript交互逻辑

```javascript
document.addEventListener('DOMContentLoaded', function() {
    const buttonContainer = document.querySelector('.breathing-button-container');
    
    buttonContainer.addEventListener('click', function() {
        window.location.href = 'https://example.com/wiki-home';
    });
});
```

**工作原理**：
- 使用 `DOMContentLoaded` 事件确保DOM加载完成后再执行代码
- 获取按钮容器元素
- 监听容器的 `click` 事件
- 点击时使用 `window.location.href` 实现页面跳转

## 2. 侧边栏高亮

### 2.1 HTML结构设计

**内容区域**：
```html
<div class="content-area">
    <h1 id="section1">章节一：Wiki 基础介绍</h1>
    <h2 id="section1-1">1.1 Wiki的历史</h2>
    <h2 id="section1-2">1.2 Wiki的特点</h2>
    <h1 id="section2">章节二：Wiki 使用指南</h1>
    <!-- 更多内容... -->
</div>
```

**侧边栏**：
```html
<div class="sidebar-nav">
    <h3>文章大纲</h3>
    <ul class="sidebar-menu" id="sidebar-menu">
        <!-- 内容由JavaScript动态生成 -->
    </ul>
</div>
```

**设计思路**：
- 内容区域的标题必须有唯一的 `id` 属性
- 侧边栏菜单容器初始为空，由JavaScript动态填充

### 2.2 数据结构设计

**邻接表存储标题关系**：
```javascript
const headingMap = new Map();
headingMap.set('section1', {
    text: '章节一：Wiki 基础介绍',
    level: 1,
    children: [
        { id: 'section1-1', text: '1.1 Wiki的历史', level: 2 },
        { id: 'section1-2', text: '1.2 Wiki的特点', level: 2 }
    ]
});
```

**工作原理**：
- 使用 `Map` 数据结构存储一级标题
- 每个一级标题对象包含文本、级别和子标题数组
- 遍历所有标题，构建层级关系

### 2.3 动态生成侧边栏菜单

```javascript
headingMap.forEach((heading, id) => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${id}">${heading.text}</a>`;
    
    if (heading.children.length > 0) {
        const ul = document.createElement('ul');
        heading.children.forEach(child => {
            const childLi = document.createElement('li');
            childLi.innerHTML = `<a href="#${child.id}">${child.text}</a>`;
            ul.appendChild(childLi);
        });
        li.appendChild(ul);
    }
    
    sidebarMenu.appendChild(li);
});
```

**工作原理**：
- 遍历邻接表中的一级标题
- 为每个一级标题创建 `<li>` 和 `<a>` 元素
- 如果有二级标题，创建嵌套的 `<ul>` 和 `<li>` 元素
- 将生成的元素添加到侧边栏菜单容器中

### 2.4 滚动监听与高亮逻辑

```javascript
function onScroll() {
    let currentHeading = null;
    
    // 找到当前视窗中最上面的标题
    headings.forEach(heading => {
        const rect = heading.getBoundingClientRect();
        if (rect.top <= 100) {
            currentHeading = heading;
        }
    });
    
    // 移除所有高亮
    document.querySelectorAll('.sidebar-menu li').forEach(li => {
        li.classList.remove('active');
    });
    
    // 高亮当前标题
    if (currentHeading) {
        const id = currentHeading.id;
        const level = parseInt(currentHeading.tagName.substring(1));
        
        const links = document.querySelectorAll('.sidebar-menu a');
        links.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
                let li = link.parentElement;
                li.classList.add('active');
                
                // 如果是二级标题，高亮父级一级标题
                if (level === 2) {
                    let parentLi = li.parentElement.parentElement;
                    parentLi.classList.add('active');
                }
            }
        });
    }
}
```

**工作原理**：
1. **定位当前标题**：
   - 使用 `getBoundingClientRect()` 获取每个标题的位置
   - 找到视窗中最上面的标题（距离顶部小于等于100px）

2. **重置高亮状态**：
   - 移除所有侧边栏菜单项的 `active` 类

3. **应用高亮**：
   - 为当前标题对应的菜单项添加 `active` 类
   - 如果是二级标题，同时为其父级一级标题添加 `active` 类

### 2.5 CSS高亮样式

```css
/* 高亮状态 */
.sidebar-menu li.active > a {
    background-color: #3498db;
    color: white;
}

/* 二级菜单样式 */
.sidebar-menu ul {
    display: none; /* 默认隐藏 */
}

/* 展开二级菜单 */
.sidebar-menu li.active > ul {
    display: block;
}
```

**工作原理**：
- `active` 类改变菜单项的背景色和文字颜色
- 二级菜单默认 `display: none` 隐藏
- 当一级标题激活时，使用 `> ul` 选择器显示其直接子菜单

## 3. 组件集成与使用

两个组件都已整合到 `main.html` 文件中，您可以通过以下方式访问：
```
http://localhost:8000/main.html
```

### 3.1 主页动画按钮使用

1. 确保按钮容器有 `breathing-button-container` 类
2. 修改按钮图片和呼吸灯图片的 `src` 属性
3. 调整 CSS 中的动画参数和颜色
4. 修改 JavaScript 中的跳转链接

### 3.2 侧边栏高亮使用

1. 确保内容区域有 `content-area` 类
2. 为所有一级和二级标题添加唯一的 `id` 属性
3. 侧边栏容器需要有 `sidebar-nav` 类
4. 菜单容器需要有 `sidebar-menu` 和 `id="sidebar-menu"` 属性

## 4. 技术要点总结

### 主页动画按钮
- **CSS动画**：使用 `@keyframes` 实现呼吸灯效果
- **定位技术**：通过相对定位和绝对定位控制元素层级
- **交互反馈**：使用 `:hover` 伪类和 `transition` 实现平滑过渡

### 侧边栏高亮
- **数据结构**：使用邻接表存储标题层级关系
- **DOM操作**：动态生成和修改页面元素
- **事件监听**：监听滚动事件实现实时高亮
- **视觉反馈**：通过CSS类操作实现高亮和展开效果

## 5. 性能优化建议

1. **节流优化**：对于侧边栏高亮，可以使用节流技术减少滚动事件的触发频率
   ```javascript
   function throttle(func, delay) {
       let timer = null;
       return function() {
           if (!timer) {
               timer = setTimeout(() => {
                   func.apply(this, arguments);
                   timer = null;
               }, delay);
           }
       };
   }
   
   window.addEventListener('scroll', throttle(onScroll, 100));
   ```

2. **图片优化**：呼吸灯和按钮图片可以使用SVG格式，减小文件大小

3. **懒加载**：对于长页面，可以考虑延迟加载非首屏内容

4. **CSS动画**：优先使用CSS动画而非JavaScript动画，利用浏览器硬件加速

这些组件都遵循了模块化设计原则，代码复用性强，可以轻松集成到任何Wiki系统中，为用户提供更好的阅读体验。