(() => {
    const layout = document.querySelector('.post-layout');
    const navigation = layout?.querySelector('.post-toc');
    const content = layout?.querySelector('.post-content');
    if (!navigation || !content) return;

    const headings = [...content.querySelectorAll('h2, h3')];
    if (!headings.length) return;

    const list = navigation.querySelector('.post-toc-list');
    const usedIds = new Set([...document.querySelectorAll('[id]')].map(element => element.id));
    const links = headings.map((heading, index) => {
        // Jekyll normally provides IDs. Keep a fallback for headings written in HTML.
        if (!heading.id) {
            const base = `section-${index + 1}`;
            let id = base;
            let suffix = 2;
            while (usedIds.has(id)) id = `${base}-${suffix++}`;
            heading.id = id;
            usedIds.add(id);
        }

        const item = document.createElement('li');
        if (heading.tagName === 'H3') item.classList.add('toc-subheading');
        const link = document.createElement('a');
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.textContent = heading.textContent.trim();
        item.append(link);
        list.append(item);
        return link;
    });

    navigation.hidden = false;
    layout.classList.add('has-toc');

    let activeIndex = -1;
    const highlight = index => {
        if (index === activeIndex) return;
        links.forEach((link, linkIndex) => {
            if (linkIndex === index) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        activeIndex = index;
    };

    const updateCurrentSection = () => {
        // Mark the last heading above the reading line, including after an anchor jump.
        const readingLine = Math.min(160, window.innerHeight * 0.25);
        let index = 0;
        headings.forEach((heading, headingIndex) => {
            if (heading.getBoundingClientRect().top <= readingLine) index = headingIndex;
        });
        if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
            index = headings.length - 1;
        }
        highlight(index);
    };

    let scheduled = false;
    const scheduleUpdate = () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(() => {
            updateCurrentSection();
            scheduled = false;
        });
    };

    links.forEach((link, index) => {
        link.addEventListener('click', () => {
            highlight(index);
            headings[index].setAttribute('tabindex', '-1');
            headings[index].focus({ preventScroll: true });
        });
    });
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('load', scheduleUpdate);
    updateCurrentSection();
})();
