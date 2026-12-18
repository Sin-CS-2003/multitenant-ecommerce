import { Poppins } from "next/font/google";

// ฟอนต์เดียวกับโลโก้ "Central Art" บนแถบด้านบนของหน้าเว็บ
const poppins = Poppins({ subsets: ["latin"], weight: ["600"] });

/** โลโก้ใหญ่ในหน้า login ของ admin */
export const AdminLogo = () => (
  <span
    className={poppins.className}
    style={{ fontSize: 44, fontWeight: 600, lineHeight: 1, color: "#000", letterSpacing: "-0.01em" }}
  >
    Central Art
  </span>
);

/** ไอคอนเล็กมุมซ้ายบนของ admin (แทนไอคอน Payload) */
export const AdminIcon = () => (
  <span
    className={poppins.className}
    aria-label="Central Art"
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 30,
      height: 30,
      borderRadius: "50%",
      border: "2px solid #000",
      background: "#f472b6",
      color: "#000",
      fontSize: 13,
      fontWeight: 600,
    }}
  >
    CA
  </span>
);
