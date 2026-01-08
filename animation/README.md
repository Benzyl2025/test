# 花朵加载动画组件

## 实现思路

### 1. 整体结构设计
- 采用三层嵌套结构：loading-container → flower-container → petals-container/petal
- 使用绝对定位和CSS transform实现花瓣的旋转和缩放动画
- 花瓣容器(petals-container)负责整体旋转，单个花瓣(petal)负责自身缩放

### 2. 花瓣设计
- 采用伪元素(::before)实现花瓣形状，便于单独控制缩放动画
- 花瓣形状使用border-radius实现椭圆效果，通过transform: rotate(180deg)调整朝向
- 花瓣旋转中心(transform-origin)设置为底部中心，确保花瓣尖端指向花心

### 3. 动画设计
- 整体旋转动画：petals-container使用rotate动画，4秒一圈
- 花瓣缩放动画：每个petal::before使用scale动画，8秒一个周期
- 依次动画效果：通过animation-delay属性实现花瓣依次缩放
- 完整显示期和空白期：动画关键帧设计确保所有花瓣显示后保持2秒，消失后保持2秒空白

### 4. 文字动画
- Loading文字使用固定定位，不随花瓣动画变化
- 省略号动画通过@keyframes控制content属性变化，实现动态省略号效果

### 5. 响应式设计
- 使用flex布局实现居中对齐
- 容器尺寸固定，确保在不同屏幕尺寸下显示一致

## 文件结构

```
animation/
├── index.html      # HTML结构文件
├── style.css       # CSS样式文件
└── README.md       # 实现思路说明
```

## 技术要点

- CSS transforms: translate, rotate, scale
- CSS animations: keyframes, animation-delay
- Flexbox布局
- 伪元素(::before)的使用
- 动画关键帧设计

## 使用方法

直接在浏览器中打开index.html文件即可查看动画效果。