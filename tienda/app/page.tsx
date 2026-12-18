import Link from "next/link";
import { PRODUCTOS, formatoMXN, productoPorDiseno } from "@/lib/catalogo";
import { Tarjeta } from "@/components/Tarjeta";
import { Revelar } from "@/components/Revelar";

export default function Inicio() {
  const legend = productoPorDiseno("P01")!;
  const foto = legend.colores[0].fotos[0];
  const drop = PRODUCTOS.filter((p) => p.coleccion === "El giro" && p.tipo === "playera");
  const hoodie = productoPorDiseno("H01")!;
  return (
    <>
      <section className="portada" aria-labelledby="titulo-portada">
        <div className="portada-plano">
          {/* La película de apertura se integra aquí cuando exista. Hasta entonces, la foto de referencia fija. */}
          <img
            src={`${foto.base}-1200.webp`}
            srcSet={`${foto.base}-640.webp 640w, ${foto.base}-1200.webp 1200w`}
            sizes="(min-width: 900px) 75vh, 100vw"
            alt={foto.alt}
            width={foto.ancho}
            height={foto.alto}
            fetchPriority="high"
          />
          <p className="estado-medio">Foto de referencia · la película de apertura está pendiente</p>
        </div>
        <div className="portada-texto">
          <p className="etiqueta">Playera · Legacy</p>
          <h1 id="titulo-portada" className="titulo-producto">
            Legend
          </h1>
          <p className="precio">{formatoMXN(legend.precio)}</p>
          <div className="acciones">
            <Link className="boton" href={`/producto/${legend.slug}`}>
              Ver playera
            </Link>
            <Link className="enlace" href="/showroom">
              Ver desfile
            </Link>
          </div>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-accesos">
        <h2 id="titulo-accesos" className="solo-lector">
          Comprar por prenda
        </h2>
        <div className="accesos">
          <Link className="acceso" href="/tienda/playeras" style={{ aspectRatio: "auto" }}>
            <div style={{ aspectRatio: "4 / 5", overflow: "hidden", background: "#f4f4f2" }}>
              <img src="/img/productos/p02-colmillos-640.webp" alt="" width={640} height={800} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div className="acceso-pie">
              <span style={{ position: "static", padding: 0 }}>Playeras</span>
              <span style={{ position: "static", padding: 0 }} aria-hidden="true">→</span>
            </div>
          </Link>
          <Link className="acceso" href="/tienda/hoodies" style={{ aspectRatio: "auto" }}>
            <div style={{ aspectRatio: "4 / 5", overflow: "hidden", background: "#f4f4f2" }}>
              <img src="/img/productos/h03-777-640.webp" alt="" width={640} height={800} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div className="acceso-pie">
              <span style={{ position: "static", padding: 0 }}>Hoodies</span>
              <span style={{ position: "static", padding: 0 }} aria-hidden="true">→</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-drop" style={{ paddingTop: 0 }}>
        <div className="seccion-cabeza">
          <Revelar como="h2">
            <span id="titulo-drop">El giro · primer drop</span>
          </Revelar>
          <Link className="enlace" href="/showroom">
            Ver desfile
          </Link>
        </div>
        <ul className="rejilla">
          {drop.map((p) => (
            <Tarjeta key={p.slug} producto={p} />
          ))}
        </ul>
      </section>

      <section className="seccion" aria-labelledby="titulo-giro" style={{ paddingTop: 0 }}>
        <div className="editorial" style={{ padding: 0 }}>
          <Revelar>
            <h2 id="titulo-giro" style={{ marginBottom: 12 }}>
              El giro
            </h2>
            <p style={{ fontSize: 18, maxWidth: "52ch", margin: 0 }}>
              Un frente reservado y una espalda que cambia lo que entendiste de la prenda. En Legend, dos ángeles que aparecen cuando giras.
            </p>
            <p style={{ marginTop: 16 }}>
              <Link className="enlace" href={`/producto/${hoodie.slug}`}>
                ¿Prefieres la hoodie? Mismo gráfico, otra caída.
              </Link>
            </p>
          </Revelar>
        </div>
      </section>
    </>
  );
}
