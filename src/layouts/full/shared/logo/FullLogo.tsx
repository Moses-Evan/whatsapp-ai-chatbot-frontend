import { Link } from "react-router";

const FullLogo = () => {
  return (
    <Link to="/" className="block w-fit max-w-[120px] overflow-hidden">
      <h1 className="whitespace-nowrap text-base font-semibold">Vino Tech</h1>
    </Link>
  );
};

export default FullLogo;
