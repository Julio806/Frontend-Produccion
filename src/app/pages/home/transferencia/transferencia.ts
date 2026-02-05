import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransferenciaService } from '../../../services/transferencia.service'; // Ajusta la ruta
import { API_BASE } from '../../../config/api-base';

@Component({
  selector: 'app-registro',
  templateUrl: './transferencia.html',
  styleUrls: ['./transferencia.css'],
  standalone: true,
  imports: [CommonModule],
})
export class TransferenciaComponent implements OnInit {

  listaDatos: any[] = [];
  // URL base para descargar los archivos desde tu backend
  // Asegúrate de que coincida con tu configuración de archivos estáticos en Spring
  readonly URL_ARCHIVOS = `${API_BASE}/uploads/`; 

  constructor(private transferenciaService: TransferenciaService) {}

  ngOnInit(): void {
    this.obtenerDatosReales();
  }

  obtenerDatosReales(): void {
    this.transferenciaService.listarTodos().subscribe({
      next: (data) => {
        this.listaDatos = data;
      },
      error: (err) => {
        console.error('Error al cargar el impulso tecnológico cafetalero:', err);
      }
    });
  }

  descargarArchivo(nombreArchivo: string): void {
    if (nombreArchivo) {
      window.open(`${this.URL_ARCHIVOS}${nombreArchivo}`, '_blank');
    } else {
      alert('Este archivo no está disponible.');
    }
  }
}