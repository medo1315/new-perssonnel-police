export const arabicIncludes = (text: string, query: string): boolean => {
    if (!text || !query) return false;

    const normalize = (str: string) => {
        return str
            .replace(/[أإآ]/g, 'ا')
            .replace(/[ى]/g, 'ي')
            .replace(/[ة]/g, 'ه')
            .toLowerCase();
    };
    return normalize(text).includes(normalize(query));
};