import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type NomeIcone =
  | 'casa'
  | 'caixa'
  | 'pessoas'
  | 'ajustes'
  | 'microfone'
  | 'parar'
  | 'enviar'
  | 'lapis'
  | 'relogio'
  | 'pessoa'
  | 'alerta'
  | 'check'
  | 'cadeado'
  | 'sino'
  | 'mensagem'
  | 'chevron'
  | 'seta';

/** Ícones de linha, 24x24, traço fino e cantos arredondados */
export function Icone({
  nome,
  tamanho = 22,
  cor = '#1B1F1C',
  traco = 1.75,
  girar = 0,
}: {
  nome: NomeIcone;
  tamanho?: number;
  cor?: string;
  traco?: number;
  girar?: number;
}) {
  const p = { stroke: cor, strokeWidth: traco, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" style={girar ? { transform: [{ rotate: `${girar}deg` }] } : undefined}>
      {desenho(nome, p, cor)}
    </Svg>
  );
}

type Props = { stroke: string; strokeWidth: number; strokeLinecap: 'round'; strokeLinejoin: 'round'; fill: string };

function desenho(nome: NomeIcone, p: Props, cor: string) {
  switch (nome) {
    case 'casa':
      return (
        <>
          <Path {...p} d="M3.5 10.5 12 3.5l8.5 7" />
          <Path {...p} d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-5.5h4v5.5h3.5a1 1 0 0 0 1-1V9" />
        </>
      );
    case 'caixa':
      return (
        <>
          <Path {...p} d="M3.5 13.5h4.8l1.4 2.5h4.6l1.4-2.5h4.8" />
          <Path {...p} d="M6.2 4.5h11.6l2.7 9v5a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 18.5v-5z" />
        </>
      );
    case 'pessoas':
      return (
        <>
          <Circle {...p} cx={9} cy={8} r={3.5} />
          <Path {...p} d="M2.5 20c.7-3.4 3.3-5.5 6.5-5.5s5.8 2.1 6.5 5.5" />
          <Path {...p} d="M15.5 4.7a3.5 3.5 0 0 1 0 6.6" />
          <Path {...p} d="M18 14.9c1.8.8 3 2.5 3.5 5.1" />
        </>
      );
    case 'ajustes':
      return (
        <>
          <Path {...p} d="M4 7.5h8.5M16.5 7.5H20" />
          <Circle {...p} cx={14.5} cy={7.5} r={2} />
          <Path {...p} d="M4 16.5h3.5M11.5 16.5H20" />
          <Circle {...p} cx={9.5} cy={16.5} r={2} />
        </>
      );
    case 'microfone':
      return (
        <>
          <Rect {...p} x={9} y={3} width={6} height={11} rx={3} />
          <Path {...p} d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
        </>
      );
    case 'parar':
      return <Rect x={7} y={7} width={10} height={10} rx={2} fill={cor} />;
    case 'enviar':
      return <Path {...p} d="M12 19V5M6 11l6-6 6 6" />;
    case 'lapis':
      return (
        <>
          <Path {...p} d="M4.5 19.5 5.5 15 15.6 4.9a1.6 1.6 0 0 1 2.2 0l1.3 1.3a1.6 1.6 0 0 1 0 2.2L9 18.5z" />
          <Path {...p} d="M13.5 7l3.5 3.5" />
        </>
      );
    case 'relogio':
      return (
        <>
          <Circle {...p} cx={12} cy={12} r={8.5} />
          <Path {...p} d="M12 7.5V12l3 2" />
        </>
      );
    case 'pessoa':
      return (
        <>
          <Circle {...p} cx={12} cy={8} r={3.5} />
          <Path {...p} d="M5 20c.9-3.6 3.7-5.5 7-5.5s6.1 1.9 7 5.5" />
        </>
      );
    case 'alerta':
      return (
        <>
          <Circle {...p} cx={12} cy={12} r={8.5} />
          <Path {...p} d="M12 7.8v4.7M12 16.2h.01" />
        </>
      );
    case 'check':
      return <Path {...p} d="M5 12.5 9.5 17 19 7.5" />;
    case 'cadeado':
      return (
        <>
          <Rect {...p} x={5} y={10.5} width={14} height={10} rx={2} />
          <Path {...p} d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
        </>
      );
    case 'sino':
      return (
        <>
          <Path {...p} d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
          <Path {...p} d="M10 20.5a2 2 0 0 0 4 0" />
        </>
      );
    case 'mensagem':
      return <Path {...p} d="M4 12a8 8 0 1 1 3.7 6.75L4 20l1.25-3.6A7.96 7.96 0 0 1 4 12z" />;
    case 'chevron':
      return <Path {...p} d="M9.5 6l6 6-6 6" />;
    case 'seta':
      return <Path {...p} d="M5 12h14M13 6l6 6-6 6" />;
  }
}
