export function aturLebarLayar(lebar: number): void {
    window.matchMedia = (kueri: string): MediaQueryList => {
        const cocok = /min-width:\s*(\d+)px/.exec(kueri);
        const matches = cocok !== null && lebar >= Number(cocok[1]);
        return {
            matches,
            media: kueri,
            onchange: null,
            addEventListener: () => {},
            removeEventListener: () => {},
            addListener: () => {},
            removeListener: () => {},
            dispatchEvent: () => false,
        };
    };
}