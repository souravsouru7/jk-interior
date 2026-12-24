/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // home page palette; the values live in src/home/home.css
        bone: 'rgb(251 248 243 / <alpha-value>)',
        sand: 'var(--sand)',
        'clay-soft': 'var(--clay-soft)',
        clay: 'var(--clay)',
        walnut: 'var(--walnut)',
        'walnut-deep': 'var(--walnut-deep)',
        ink: 'rgb(51 39 31 / <alpha-value>)',
        soft: 'var(--soft)',
        amber: {
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        stone: {
          50: '#fafaf9',
          100: '#f5f5f4',
          600: '#57534e',
          800: '#292524',
          900: '#1c1917',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      backdropBlur: {
        md: '12px',
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1.16' }],
        'mobile-h1': ['2rem', { lineHeight: '1.2' }],
        'mobile-h2': ['1.75rem', { lineHeight: '1.3' }],
        'mobile-h3': ['1.5rem', { lineHeight: '1.4' }],
      },
    },
  },
  plugins: [
    // live: the 3D scroll story is running; still: the static version is shown
    // tall: phones and upright tablets, where text sits below the room
    ({ addVariant }) => {
      addVariant('tall', '@media (max-width: 767px), (max-aspect-ratio: 1/1)');
      addVariant('live', '[data-mode="live"] &');
      addVariant('still', '[data-mode="static"] &');
    },
  ],
}
