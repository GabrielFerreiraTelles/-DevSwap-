/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#81A1C1',
          dark: '#1A1B26',
          light: '#88C0D0',
        },
        accent: '#88C0D0',
        success: '#A3BE8C',
        warning: '#EBCB8B',
        danger: '#BF616A',
        surface: '#24283B',
        text: {
          DEFAULT: '#D8DEE9',
          secondary: '#565F89',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #81A1C1 0%, #88C0D0 100%)',
        'gradient-dark': 'linear-gradient(135deg, rgba(129, 161, 193, 0.08) 0%, rgba(136, 192, 208, 0.08) 100%)',
        'gradient-surface': 'linear-gradient(135deg, #24283B 0%, #1A1B26 100%)',
      },
      borderColor: {
        DEFAULT: 'rgba(129, 161, 193, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      boxShadow: {
        'glow': '0 0 20px rgba(129, 161, 193, 0.15)',
        'glow-lg': '0 0 40px rgba(129, 161, 193, 0.2)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.2)',
        'card-hover': '0 8px 32px rgba(129, 161, 193, 0.15)',
      },
    },
  },
  plugins: [],
}
