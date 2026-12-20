import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    // Try to get stored language from local storage, default to 'en'
    // A ?lang=fr|en link (old /fr/ addresses redirect here) wins over the stored choice.
    const [language, setLanguage] = useState(() => {
        const url = new URL(window.location.href);
        const fromUrl = url.searchParams.get('lang');
        if (fromUrl === 'fr' || fromUrl === 'en') {
            url.searchParams.delete('lang');
            window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
            return fromUrl;
        }
        let saved = null;
        try { saved = localStorage.getItem('xyber_lang'); } catch { /* storage blocked */ }
        return saved || 'en';
    });

    // Update local storage and document lang attribute when language changes
    useEffect(() => {
        try { localStorage.setItem('xyber_lang', language); } catch { /* storage blocked */ }
        document.documentElement.lang = language;
    }, [language]);

    const toggleLanguage = () => {
        setLanguage(prev => (prev === 'en' ? 'fr' : 'en'));
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
