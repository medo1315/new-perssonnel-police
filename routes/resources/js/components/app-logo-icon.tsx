import logoP from '../assets/logoP.png';

export default function AppLogoIcon(props: React.ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src={logoP}
            alt="Logo"
            {...props}
            className={`object-contain ${props.className || ''}`}
        />
    );
}
