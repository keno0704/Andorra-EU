/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#003399', // Deep Government Blue
                    light: '#3366CC',
                    dark: '#002266',
                },
                secondary: {
                    DEFAULT: '#C6A700', // Official Gold/Ocre
                    light: '#E6C200',
                    dark: '#998100',
                },
                background: '#F8F9FA', // Anti-fatigue light gray
                surface: '#FFFFFF',
                status: {
                    success: '#10B981', // Emerald
                    error: '#EF4444',   // Red
                    warning: '#F59E0B', // Amber
                }
            },
            fontFamily: {
                sans: ['Inter', 'Roboto', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
