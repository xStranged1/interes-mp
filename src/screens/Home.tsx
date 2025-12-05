import { useDarkMode } from '../contexts/DarkModeContext';
import RendimientosCalculator from '@/components/Home';

export default function Home() {
    const { darkMode, setDarkMode } = useDarkMode();

    return (
        <>
            <main className="grow">
                <RendimientosCalculator darkMode={darkMode} />
            </main>
        </>
    );
}

