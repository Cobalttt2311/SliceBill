interface CopyrightFooterProps {
  className?: string;
}

export function CopyrightFooter({ className = "" }: CopyrightFooterProps) {
  return (
    <footer className={`py-7 text-center text-xs text-[#64748B] ${className}`}>
      <p>
        &copy; {new Date().getFullYear()} SliceBill — Made by{" "}
        <a
          href="https://cobalttt2311.github.io/portofolio/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#3678BF] underline-offset-2 transition-colors hover:text-[#1E293B] hover:underline"
        >
          Cobalt
        </a>
      </p>
    </footer>
  );
}
