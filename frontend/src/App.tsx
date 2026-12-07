import { createBrowserRouter, RouterProvider } from 'react-router'
import { RutaProtegida } from './modules/auth/componentes/RutaProtegida'
import { PaginaIngreso } from './modules/auth/paginas/PaginaIngreso'
import { PaginaIngresoDocente } from './modules/auth/paginas/PaginaIngresoDocente'
import { PaginaEjercicios } from './modules/contenido/paginas/PaginaEjercicios'
import { PaginaMaterias } from './modules/contenido/paginas/PaginaMaterias'
import { PaginaAulas } from './modules/docente/paginas/PaginaAulas'
import { PaginaPanelAula } from './modules/docente/paginas/PaginaPanelAula'
import { PaginaPractica } from './modules/practica/paginas/PaginaPractica'
import { Layout } from './shared/layout/Layout'

// Cada módulo (modules/<modulo>) agrega aquí sus rutas.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // M1: ingreso (CU1 estudiante, CU2 docente)
      { path: '/ingresar', element: <PaginaIngreso /> },
      { path: '/docente/ingresar', element: <PaginaIngresoDocente /> },
      {
        // Estudiante: sesión + nivel educativo elegido (CU3–CU4)
        element: <RutaProtegida rol="estudiante" />,
        children: [
          { path: '/', element: <PaginaMaterias /> }, // M2 + M3 (CU5, CU12)
          { path: '/materias/:materia', element: <PaginaEjercicios /> }, // M2 + M5 (CU7, CU20, CU21)
          { path: '/practica/:ejercicioId', element: <PaginaPractica /> }, // M3 + M4 (CU9–CU17)
        ],
      },
      {
        // Docente (CU4)
        element: <RutaProtegida rol="docente" />,
        children: [
          { path: '/docente', element: <PaginaAulas /> }, // M1 (CU2)
          { path: '/docente/aulas/:aulaId', element: <PaginaPanelAula /> }, // M6 (CU23–CU25)
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
