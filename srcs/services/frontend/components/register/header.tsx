import LanguageSwitcher from "../ui/language-switcher";
import { Brand } from "../ui/brand";

export default function Header({ lang }: {lang: string}){
	return(
		<nav className="w-full bg-white border-b border-[#E5E7E5]">
			<div className="mx-auto max-w-4xl h-14 px-12 flex items-center justify-between">
				<Brand compact href={`/${lang}`} />
            	<LanguageSwitcher />
			</div>
		</nav>
	);
}