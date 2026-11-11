import React from "react";
import Image from "next/image";

export interface BrandHeaderProps {
  brandName?: string;
  iconUrl?: string;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  brandName = "Anurassaa",
  iconUrl = "/images/a_icon.png",
}) => {
  return (
    <header className="anurassa-brand-header" role="banner">
      <div className="anurassa-brand-container">
        <div className="anurassa-emblem-trigger" aria-hidden="true">
          <Image
            src={iconUrl}
            alt=""
            width={44}
            height={44}
            loading="eager"
            className="anurassa-emblem-image"
          />
        </div>

        <h1 className="anurassa-brand-title">
          {brandName}
        </h1>
      </div>
    </header>
  );
};

export default BrandHeader;
