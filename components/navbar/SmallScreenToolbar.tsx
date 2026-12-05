import LanguageSwitcher from "../i18n/LanguageSwitcher";
import Logo from "../Logo";
import ModeToggle from "../theme/ThemeToggle";

const SmallScreenToolbar = () => {
  return (
    <header className="w-full flex justify-between items-center gap-2 px-2 md:hidden">
      <Logo />
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <ModeToggle />
      </div>
    </header>
  );
};

export default SmallScreenToolbar;
