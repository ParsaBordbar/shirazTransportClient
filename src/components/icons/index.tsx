const IconWrapper = ({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) => {
  return (
    <div
      className={
        "h-fit w-fit cursor-pointer transition-all duration-300 " + className
      }
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default IconWrapper;
