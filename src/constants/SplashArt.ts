/**
 * Geometria da splash, extraída do ícone do app (arte de 1024x1024).
 * O vetor de origem fica em assets/images/icon.png; para mudar a arte, atualize estes caminhos.
 */

/** Recorte do símbolo (F com BR) dentro da arte de 1024x1024. */
export const SPLASH_MARK_BOX = { x: 205, y: 250, width: 615, height: 540 } as const;

/** Símbolo do logo: o F e as letras B e R, já inclinadas. */
export const SPLASH_MARK: string[] = [
  'M820 250C792 332 740 372 660 372H432Q408 372 403 396L389 470H710C686 542 642 580 572 580H368L327 790H205L276 424C296 318 354 250 462 250Z',
  'M429.1 605 406.2 723H385.5L408.5 605ZM442.2 672.8H409.6L413 655.4H444.3Q452.9 655.4 458.3 651.1Q463.6 646.8 465.1 638.9Q466.6 631.3 462.7 627.3Q458.8 623.2 450.1 623.2H418.6L422.2 605H455.4Q472.9 605 481.2 613.6Q489.6 622.1 486.7 636.8Q484.6 647.6 478 654.8Q471.5 662 460.7 665.2L461.1 663Q471.6 665.5 475.9 672.6Q480.1 679.7 477.9 691Q476 701 470.1 708.2Q464.2 715.4 454.8 719.2Q445.4 723 433.3 723H399.2L402.8 704.8H436Q444.8 704.8 450.3 700.6Q455.7 696.4 457.3 688.5Q458.8 680.9 454.8 676.8Q450.8 672.8 442.2 672.8Z',
  'M511.6 723H490.9L513.9 605H558.9Q579.1 605 588.3 614.7Q597.6 624.4 594.2 641.8Q591.9 653.7 584.9 662Q577.9 670.2 566.5 674.6L579.5 723H556.9L545.3 678.9H520.2ZM530.9 623.4 523.7 660.7H548.1Q557.9 660.7 564.4 655.7Q570.8 650.7 572.6 641.8Q574.3 632.9 569.7 628.2Q565.2 623.4 555.3 623.4Z',
];

/** Faixa de baixo da arte (o gramado), no mesmo sistema de coordenadas. */
export const SPLASH_GROUND_BOX = { x: 0, y: 740, width: 1024, height: 284 } as const;

/** Gramado: uma elipse cheia mais as linhas do campo (lateral, círculo central e meio de campo). */
export const SPLASH_GROUND = {
  field: { cx: 512, cy: 1030, rx: 760, ry: 270 },
  sideline: { cx: 512, cy: 1036, rx: 724, ry: 238 },
  centerCircle: { cx: 512, cy: 912, rx: 196, ry: 50 },
  centerSpot: { cx: 512, cy: 912, rx: 26, ry: 8 },
  halfwayLine: 'M506 798H518L528 1024H496Z',
  lineWidth: 12,
} as const;
