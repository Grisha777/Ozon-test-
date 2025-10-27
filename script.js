class Progress {
    constructor(progressElement, options = {}) {
        this.container = progressElement;
        this.size = options.size ?? 120;
        this.strokeWidth = options.strokeWidth ?? 10;
        this.bgColor = options.bgColor ?? '#eff3f6';
        this.progressColor = options.progressColor ?? '#005bff';
        this.strokeLinecap = options.strokeLinecap ?? 'butt'; 
        this.baseValue = options.baseValue ?? 60;
        this.rotationSpeed = options.rotationSpeed ?? 100;

        this.value = this.baseValue;
        this.isAnimated = false;
        this.isHidden = false;
        this.rotation = 0;
        this.animation = null;
        this.lastTimestamp = null;

        this.createSVG();
        this.render();
    }
    
    createSVG() {
        const size = this.size;
        const strokeWidth = this.strokeWidth;
        const radius = (size - strokeWidth) / 2;
        const cx = size / 2;
        const cy = size / 2;
        this.circumference = 2 * Math.PI * radius;

        this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svg.setAttribute('width', size);
        this.svg.setAttribute('height', size);
        this.svg.setAttribute('viewBox', `0 0 ${size} ${size}`);

        const attributes = {
            cx: cx,
            cy: cy,
            r: radius,
            fill: 'none',
            'stroke-width': strokeWidth,
        };

        this.bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        this.progressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

        for (const [key, value] of Object.entries(attributes)) {
            this.bgCircle.setAttribute(key, value);
            this.progressCircle.setAttribute(key, value);
        }

        this.bgCircle.setAttribute('stroke', this.bgColor);
        this.progressCircle.setAttribute('stroke', this.progressColor);
        this.progressCircle.setAttribute('stroke-linecap', this.strokeLinecap);
        this.progressCircle.setAttribute('stroke-dasharray', this.circumference);

        this.svg.appendChild(this.bgCircle);
        this.svg.appendChild(this.progressCircle);
        this.container.appendChild(this.svg);
    }

    setValue(value) {
        this.value = value;
        this.isHidden = false;
        this.isAnimated = false;
        this.render();
    }

    setAnimate(isAnimated) {
        if (this.isAnimated === isAnimated) return;

        if (isAnimated) {
            this.isHidden = false;
            this.isAnimated = true;
            this.startRotation();
        } else {
            this.isAnimated = false;
            this.stopRotation();
        }
        this.render();
    }

    setHidden(isHidden) {
        if (this.isHidden === isHidden) return;

        this.isHidden = isHidden;
        if (isHidden) {
            this.isAnimated = false;
            this.stopRotation();
        }
        this.render();
    }

    startRotation() {
        const animate = (timestamp) => {
            if (!this.lastTimestamp) this.lastTimestamp = timestamp;
            const elapsed = timestamp - this.lastTimestamp;

            this.rotation += (elapsed / 1000) * this.rotationSpeed;
            this.lastTimestamp = timestamp;

            this.updateTransform();

            if (this.isAnimated) this.animation = requestAnimationFrame(animate);
        };
        this.lastTimestamp = null;
        this.animation = requestAnimationFrame(animate);
    }

    stopRotation() {
        if (this.animation) {
            cancelAnimationFrame(this.animation);
            this.animation = null;
        }
        this.rotation = 0;
        this.updateTransform();
    }

    updateTransform() {
        this.svg.style.transform = `rotate(${this.rotation - 90}deg)`;
        this.svg.style.transformOrigin = 'center';
    }

    render() {
        this.container.style.display = this.isHidden ? 'none' : 'block';

        if (!this.isAnimated) {
            const offset = this.circumference - (this.value / 100) * this.circumference;
            this.progressCircle.setAttribute('stroke-dashoffset', offset);
        }
        this.updateTransform();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const progress = new Progress(document.getElementById('progress'), {});
    
    const valueInput = document.getElementById('valueInput');
    const animateCheck = document.getElementById('animateCheck');
    const hideCheck = document.getElementById('hideCheck');

    valueInput.value = progress.value;

    valueInput.addEventListener('input', () => {
        value = Math.max(0, Math.min(valueInput.value, 100));
        valueInput.value = value;
        progress.setValue(value);
    });

    animateCheck.addEventListener('change', () => {
        animateCheck.checked ? valueInput.disabled = true : valueInput.disabled = false;
        progress.setAnimate(animateCheck.checked);
    });

    hideCheck.addEventListener('change', () => {
        if (hideCheck.checked) {
            animateCheck.checked = false;
            animateCheck.disabled = true;
            valueInput.disabled = true;
        } else {
            animateCheck.disabled = false;
            valueInput.disabled = false;
        }
        progress.setHidden(hideCheck.checked);
    });
});


