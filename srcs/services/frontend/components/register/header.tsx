import LanguageSwitcher from "../ui/language-switcher";
import { Brand } from "../ui/brand";

export default function Header({ lang }: {lang: string}){
	return(
		<nav className="w-full bg-white border-b border-[#E5E7E5]">
			<div className="mx-auto max-w-lg sm:max-w-2xl lg:max-w-6xl h-16 sm:h-18 lg:h-20 px-4 sm:px-6 lg:px-10 flex items-center justify-between">
				<Brand compact href={`/${lang}`} />
            	<LanguageSwitcher />
			</div>
		</nav>
	);
}