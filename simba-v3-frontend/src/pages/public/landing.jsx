import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";

export default function Landing() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Peminjaman BMN</h2>
        <p className="text-sm text-muted mb-4">
          Ajukan peminjaman BMN secara online, lacak status dengan kode tiket.
        </p>
        <Link className="underline" to="/peminjaman">
          Buka formulir
        </Link>
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Permintaan Persediaan</h2>
        <p className="text-sm text-muted mb-4">
          Minta persediaan dengan sekali halaman, tanpa reload.
        </p>
        <Link className="underline" to="/permintaan">
          Buka formulir
        </Link>
      </Card>
      <Card className="p-6 md:col-span-2">
        <h2 className="text-lg font-semibold mb-2">Lacak Tiket</h2>
        <p className="text-sm text-muted mb-4">
          Masukkan kode SIMBA-XXXXXX untuk melihat status.
        </p>
        <Link className="underline" to="/tiket">
          Ke halaman lacak
        </Link>
      </Card>
    </div>
  );
}
