interface UsperdiLogoProps {
    iconSize?: number;
    className?: string;
}

export default function UsperdiLogo({ iconSize = 24, className = "" }: UsperdiLogoProps) {
    return (
        <span className={`inline-flex items-center gap-2 select-none ${className}`}>
            <svg
                width={iconSize}
                height={iconSize}
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <path
                    d="M16 3C10.477 3 6 7.477 6 13C6 19.75 16 29 16 29C16 29 26 19.75 26 13C26 7.477 21.523 3 16 3Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
                <circle
                    cx="15"
                    cy="12.5"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="2.4"
                />
                <path
                    d="M18 15.5L20.5 18"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                />
            </svg>
            <span>USPerdi</span>
        </span>
    );
}