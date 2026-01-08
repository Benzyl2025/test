// 侧边栏高亮JavaScript代码
document.addEventListener('DOMContentLoaded', function() {
    function initSidebarHighlight() {
        // 获取所有一级、二级和三级标题
        const headings = document.querySelectorAll('.content-area h1[id], .content-area h2[id], .content-area h3[id]');
        
        // 创建邻接表存储标题关系
        const headingMap = new Map();
        let currentLevel1 = null;
        let currentLevel2 = null;
        
        // 遍历标题构建层级关系
        headings.forEach(heading => {
            const id = heading.id;
            const text = heading.textContent;
            const level = parseInt(heading.tagName.substring(1));
            
            if (level === 1) {
                currentLevel1 = id;
                headingMap.set(id, {
                    text: text,
                    level: level,
                    children: [],
                    element: heading
                });
                currentLevel2 = null; // 重置二级标题
            } else if (level === 2 && currentLevel1) {
                currentLevel2 = id;
                const level2Item = {
                    id: id,
                    text: text,
                    level: level,
                    children: [],
                    element: heading
                };
                headingMap.get(currentLevel1).children.push(level2Item);
            } else if (level === 3 && currentLevel2) {
                // 找到对应的二级标题，并添加三级标题作为其子节点
                const level1Item = headingMap.get(currentLevel1);
                if (level1Item) {
                    const level2Item = level1Item.children.find(item => item.id === currentLevel2);
                    if (level2Item) {
                        level2Item.children.push({
                            id: id,
                            text: text,
                            level: level,
                            element: heading
                        });
                    }
                }
            }
        });
        
        // 生成侧边栏菜单
        const sidebarMenu = document.getElementById('sidebar-menu');
        sidebarMenu.innerHTML = '';
        
        headingMap.forEach((heading, id) => {
            // 创建一级菜单项
            const li = document.createElement('li');
            li.innerHTML = `<a href="#${id}">${heading.text}</a>`;
            
            // 如果有二级标题，创建二级菜单
            if (heading.children.length > 0) {
                const ul2 = document.createElement('ul');
                heading.children.forEach(child => {
                    const childLi = document.createElement('li');
                    childLi.innerHTML = `<a href="#${child.id}">${child.text}</a>`;
                    
                    // 如果有三级标题，创建三级菜单
                    if (child.children && child.children.length > 0) {
                        const ul3 = document.createElement('ul');
                        child.children.forEach(grandchild => {
                            const grandchildLi = document.createElement('li');
                            grandchildLi.innerHTML = `<a href="#${grandchild.id}">${grandchild.text}</a>`;
                            ul3.appendChild(grandchildLi);
                        });
                        childLi.appendChild(ul3);
                    }
                    
                    ul2.appendChild(childLi);
                });
                li.appendChild(ul2);
            }
            
            sidebarMenu.appendChild(li);
        });
        
        // 更新高亮状态的核心函数
        function updateHighlight() {
            // 滚动高亮逻辑，总是执行，不依赖URL哈希
            let currentHeading = null;
            
            // 遍历所有标题，找到当前视窗中最上面的标题
            headings.forEach(heading => {
                const rect = heading.getBoundingClientRect();
                // 标题顶部在视口顶部下方100px以内或上方，视为当前标题
                if (rect.top <= 100) {
                    currentHeading = heading;
                }
            });
            
            // 移除所有高亮状态
            document.querySelectorAll('.sidebar-menu li').forEach(li => {
                li.classList.remove('active');
            });
            
            if (currentHeading) {
                const id = currentHeading.id;
                const level = parseInt(currentHeading.tagName.substring(1));
                
                // 直接通过href选择器找到对应的链接
                const link = document.querySelector(`.sidebar-menu a[href="#${id}"]`);
                if (link) {
                    let li = link.parentElement;
                    li.classList.add('active');
                    
                    // 根据标题级别高亮父级标题
                    if (level === 2) {
                        // 二级标题，高亮其父级一级标题
                        let parentLi = li.parentElement.parentElement;
                        parentLi.classList.add('active');
                    } else if (level === 3) {
                        // 三级标题，高亮其父级二级标题和父父级一级标题
                        let parentLi = li.parentElement.parentElement;
                        parentLi.classList.add('active');
                        let grandparentLi = parentLi.parentElement.parentElement;
                        grandparentLi.classList.add('active');
                    }
                }
            }
        }
        
        // 初始执行一次
        updateHighlight();
        
        // 添加滚动事件监听，不使用节流，确保实时响应
        window.addEventListener('scroll', updateHighlight);
        
        // 监听hashchange事件，处理URL哈希变化
        window.addEventListener('hashchange', updateHighlight);
        
        // 监听点击事件，处理侧边栏点击
        document.querySelector('.sidebar-menu').addEventListener('click', function(e) {
            if (e.target.tagName === 'A') {
                // 立即执行一次，然后延迟执行，确保页面滚动后高亮正确
                updateHighlight();
                setTimeout(updateHighlight, 100);
            }
        });
        
        // 监听页面加载完成事件
        window.addEventListener('load', updateHighlight);
    }
    
    // 初始化侧边栏高亮
    initSidebarHighlight();
});