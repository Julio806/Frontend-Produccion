import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; 
import { HttpClientModule } from '@angular/common/http'; 
import { Router } from '@angular/router';
import { API_BASE } from '../../config/api-base';

// Importaciones de Eventos
import { EventoService, IEventoVisualizacion } from '../../services/eventos.service';
// 🚩 AÑADIDO: Importamos ProyectoService y la interfaz ProyectoPublico
import { ProyectoService, ProyectoPublico } from '../../services/proyecto.service'; 

import { ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: true,
  // 🚩 Añadimos HttpClientModule (si tu aplicación no lo provee globalmente) y EventoService
  imports: [CommonModule, RouterLink, HttpClientModule], 
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
  encapsulation: ViewEncapsulation.Emulated,
  providers: [EventoService, ProyectoService] // Se recomienda proveer el servicio si no está en 'root'
})
export class Home implements OnInit {
  protected readonly title = signal('CafeHub');


  // =========================================================
  // 🚩 PROPIEDADES DE ESTADO DEL EVENTO (ORIGINALES - INTACTAS)
  ultimosEventos: IEventoVisualizacion[] = [];
  cargando: boolean = true;
  // -------------------------------------

  // =========================================================
  // 🚩 PROPIEDADES PARA PROYECTOS (AÑADIDAS)
  proyectos: ProyectoPublico[] = []; 
  // -------------------------------------

  // 🚩 CONSTRUCTOR (MODIFICADO para inyectar ProyectoService)
  constructor(
    private router: Router,
    private eventoService: EventoService,
    private proyectoService: ProyectoService // 🚩 AÑADIDO
    ) { }

    

  ngOnInit(): void {
    this.cargarUltimosEventos();
    this.cargarProyectos(); // 🚩 CARGA DE PROYECTOS AÑADIDA
  }


navegarAFiltro(subtema: string) {
  // Forzamos la limpieza de Bootstrap para que no bloquee el hilo de ejecución
  const backdrop = document.querySelector('.modal-backdrop');
  if (backdrop) backdrop.remove();
  document.body.classList.remove('modal-open');
  document.body.style.overflow = 'auto';

  // Navegamos
  this.router.navigate(['/verproyectos'], { 
    queryParams: { filtro: subtema } 
  });
}



  // 🚩 LÓGICA DE CARGA DE EVENTOS (ORIGINAL - INTACTA)
  cargarUltimosEventos(): void {
    this.cargando = true;
    this.eventoService.listarUltimosTres().subscribe({
      next: (eventos) => {
        this.ultimosEventos = eventos.slice(0, 3);
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error cargando últimos eventos:', err);
        this.cargando = false;
      }
    });
  }

  // 🚩 FUNCIONES AUXILIARES PARA EL HTML (ORIGINALES - INTACTAS)
  obtenerUrlEvidencia(nombreArchivo: string): string {
    return `${API_BASE}/uploads/${nombreArchivo}`; 
  formatearDia(fechaStr: string): string {
    if (!fechaStr) return 'XX';
    // Creamos el objeto Date a partir del string
    const date = new Date(fechaStr);
    // getUTCDate() devuelve el día exacto sin importar la zona horaria local
    return date.getUTCDate().toString().padStart(2, '0');
  }

  formatearMes(fechaStr: string): string {
    if (!fechaStr) return 'Mes';
    // Usamos nombres cortos o largos según prefieras
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const date = new Date(fechaStr);
    // getUTCMonth() asegura obtener el mes correcto de la cadena original
    return meses[date.getUTCMonth()];
  }
    
  // =========================================================
  // 🚩 LÓGICA DE CARGA DE PROYECTOS (AÑADIDA)
  // =========================================================
  cargarProyectos(): void {
    this.proyectoService.listarProyectosPublicos().subscribe({
      next: (lista) => {
        this.proyectos = lista;
      },
      error: (err) => {
        console.error('Error listando proyectos públicos:', err);
      }
    });
  }

  // =========================================================
  // 🚩 FUNCIONES AUXILIARES DE PROYECTOS (AÑADIDAS para el HTML)
  // =========================================================

    verProyecto(p: ProyectoPublico): void {
        console.log('Ver Proyecto:', p.nombre); 
    }

    obtenerUrlImagen(url: string | null): string {
        return url || '/Imegenes/default_project.png';
    }

    obtenerClaseEstatus(estado: string | null | undefined): string {
        const valor = (estado || '').toLowerCase();
        if (valor.includes('curso')) {
            return 'badge badge-encurso';
        }
        if (valor.includes('final')) {
            return 'badge badge-finalizado';
        }
        if (valor.includes('cancel')) {
            return 'badge badge-cancelado';
        }
        return 'badge badge-default';
    }

    // Usado por [ngClass] en el HTML de proyectos
    obtenerFondoDinamico(index: number): string {
        switch (index % 3) {
            case 0: return 'bg-primary-custom';
            case 1: return 'bg-dark';
            case 2: return 'bg-success-custom';
            default: return 'bg-secondary';
        }
    }
    
    downloadFile(project: ProyectoPublico): void {
        if (!project.documentoUrl) return;

        let url = project.documentoUrl;
        url = `${API_BASE}${url}`; 
        
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.click();
    }
    
    previewFile(project: ProyectoPublico): void {
        if (!project.documentoUrl) { return; }

        const match = project.documentoUrl.match(/\/download\/(\d+)/);
        if (!match) { return; }

        const mediaId = match[1];
        const url = `${API_BASE}/media/view/${mediaId}`;

        window.open(url, '_blank');
    }
}