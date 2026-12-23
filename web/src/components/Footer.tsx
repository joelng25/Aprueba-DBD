const CONTRIBUTORS = [
  {
    name: "Hugo Nienhausen",
    GitHub: "https://github.com/HugoNienhausen",
    LinkedIn: "https://www.linkedin.com/in/hugonienhausen/",
  },
  {
    name: "Joel Novio",
    GitHub: "https://github.com/joelng25/Aprueba-DBD",
    LinkedIn: "https://www.linkedin.com/in/joel-novio/",
  },
] as const;

const ICON_PATHS = {
  GitHub: "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.63-.735-3.63-.735-.39-.99-.96-1.255-.96-1.255-.78-.53.06-.52.06-.52.765.055 1.17.795 1.17.795.765 1.305 2.025.93 2.52.71.075-.555.3-.93.54-1.14-1.875-.21-3.855-.945-3.855-4.215 0-.93.33-1.695.87-2.295-.09-.21-.375-1.065.09-2.22 0 0 .705-.225 2.31.855.675-.195 1.395-.285 2.115-.285.72 0 1.44.09 2.115.285 1.605-1.08 2.31-.855 2.31-.855.465 1.155.18 2.01.09 2.22.54.6.87 1.365.87 2.295 0 3.27-1.95 4.005-3.81 4.215.3.255.57.765.57 1.53 0 1.11-.015 2.01-.015 2.28 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z",
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

export default function Footer() {
  return (
    <footer className="app-footer">
      <p className="app-footer__name">Preguntes</p>
      <div className="app-footer__people">
        {CONTRIBUTORS.map((person) => (
          <div key={person.name} className="app-footer__person" role="group" aria-label={person.name}>
            <p className="app-footer__name">{person.name}</p>
            <div className="app-footer__links">
              {(["GitHub", "LinkedIn"] as const).map((platform) => (
                <a
                  key={platform}
                  href={person[platform]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-footer__link"
                  title={`${platform} de ${person.name}`}
                  aria-label={`${platform} de ${person.name}`}
                >
                  <svg className="app-footer__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={ICON_PATHS[platform]} />
                  </svg>
                  <span>{platform}</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
