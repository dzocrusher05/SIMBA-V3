// src/pages/public/Tiket.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Tiket() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const go = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    navigate(`/tiket/${code.trim()}`);
  };

  return (
    <Card className="p-6 max-w-2xl">
      <h1 className="text-lg font-semibold">Lacak Tiket</h1>
      <p className="text-sm text-muted mt-1">
        Masukkan kode tiket Anda untuk melihat detail & status.
      </p>

      <form onSubmit={go} className="mt-4 flex flex-col sm:flex-row gap-2">
        <Input
          placeholder="SIMBA-XXXXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button type="submit">Lihat</Button>
      </form>
    </Card>
  );
}
