import React, { createContext, useContext, useState, useMemo } from 'react'

type ThemeMode = 'light' | 'dark'

type Theme = {
	mode: ThemeMode,
    container: {
        backgroundColor: string,
    },
    label:{
        color: string,
    },
    text: {
        color: string,
    },
    subTitle: {
        color: string,
    },
    icon: {
        mutedColor: string,
    },
    input:{
        borderColor: string,
        backgroundColor: string,
        color: string,
    },
    divider: {
        backgroundColor: string,
    },
    card: {
        borderColor: string,
        backgroundColor: string,
        color: string,
    },
    delete: {
        color: string,
    },
    emptyList: {
        color: string,
    },
    button: {
        backgroundColor: string,
        textColor: string,
    },
	switch: {
        trackColor: string,
        thumbColor: string,
    },
}

const makeLightTheme = (): Theme => ({
	mode: 'light',
    container: {
        backgroundColor: '#fff',
    },
    label: {
        color: '#846052',
    },
    text: {
        color: '#444'
    },
    subTitle: {
        color: '#666'
    },
    icon: {
        mutedColor: '#888888',
    },
    input: {
        borderColor: '#846052',
        backgroundColor: '#fff',
        color: '#846052',
    },
    divider: {
        backgroundColor: '#eee',
    },
    card: {
        borderColor: '#eee',
        backgroundColor: '#fff',
        color: '#846052',
    },
    delete: {
        color: '#d9534f',
    },
    emptyList: {
        color: '#888',
    },
    button: {
        backgroundColor: '#846052',
        textColor: '#fff',
    },
	switch: {
        trackColor: '#222',
        thumbColor: '#ff9800',
    },
})

const makeDarkTheme = (): Theme => ({
	mode: 'dark',
    container: {
        backgroundColor: '#121212',
    },
    label: {
        color: '#C19A6B',
    },
    text: {
        color: '#FFFFFF',
    },
    subTitle: {
        color: '#666666',
    },
    icon: {
        mutedColor: '#888888',
    },
    input: {
        borderColor: '#C19A6B',
        backgroundColor: '#eeeeee',
        color: '#2A2A2A',
    },
    divider: {
        backgroundColor: '#2C2C2C',
    },
    card: {
        borderColor: '#2C2C2C',
        backgroundColor: '#cccccc',
        color: '#FFFFFF',
    },
    delete: {
        color: '#FF6B6B',
    },
    emptyList: {
        color: '#B0B0B0',
    },
    button: {
        backgroundColor: '#A57D65',
        textColor: '#fff',
    },
	switch: {
        trackColor: '#444444',
        thumbColor: '#FFB74D',
    },
})

type ThemeContextValue = {
	mode: ThemeMode
	theme: Theme
	setMode: (m: ThemeMode) => void
	toggleMode: () => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
	const [mode, setMode] = useState<ThemeMode>('light');

	const toggleMode = () => setMode(mode => (mode === 'light' ? 'dark' : 'light'));

	const theme = useMemo(() => (mode === 'light' ? makeLightTheme() : makeDarkTheme()), [mode]);

	const value = useMemo(() => ({ mode, theme, setMode, toggleMode }), [mode, theme]);
	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useThemeContext = () => {
	const themeContext = useContext(ThemeContext)
	if (!themeContext) throw new Error('useThemeContext must be used within ThemeProvider')
	return themeContext
}

export default ThemeProvider
