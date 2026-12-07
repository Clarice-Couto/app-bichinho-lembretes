import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Cartao, Chip, Rotulo } from '../../componentes/ui';
import { useGuardados } from '../../estado/guardados';
import { avisoDeTeste, pedirPermissao } from '../../lembretes/notificacoes';
import { cores } from '../../tema';
import { vozDisponivel } from '../../voz/useVoz';

const HORAS = [18, 19, 20, 21, 22];

function Linha({ titulo, sub, valor, mudar }: { titulo: string; sub?: string; valor: boolean; mudar: (v: boolean) => void }) {
  return (
    <View style={styles.linha}>
      <View style={{ flex: 1 }}>
        <Text style={styles.linhaTitulo}>{titulo}</Text>
        {sub && <Text style={styles.linhaSub}>{sub}</Text>}
      </View>
      <Switch value={valor} onValueChange={mudar} trackColor={{ true: cores.verde, false: cores.borda }} thumbColor="#fff" />
    </View>
  );
}

export default function Ajustes() {
  const { ajustes, mudarAjustes, apagarTudo, itens } = useGuardados();
  const [aviso, setAviso] = useState('');
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  async function ligarAvisos(ligar: boolean) {
    if (!ligar) {
      mudarAjustes({ notificacoesLigadas: false });
      setAviso('');
      return;
    }
    const ok = await pedirPermissao();
    mudarAjustes({ notificacoesLigadas: ok });
    setAviso(ok ? '' : 'O celular não deixou. Libera as notificações do Mandacaru nos ajustes do celular.');
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Text style={styles.cabecalho}>Ajustes</Text>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 40 }}>
        <Rotulo>Teu nome</Rotulo>
        <TextInput
          style={styles.campo}
          value={ajustes.nome}
          onChangeText={(nome) => mudarAjustes({ nome: nome.slice(0, 30) })}
          placeholder="Como o Mandacaru te chama?"
          placeholderTextColor={cores.texto2}
        />

        <Rotulo>Avisos</Rotulo>
        <Cartao estilo={{ gap: 14 }}>
          <Linha
            titulo="Mandacaru pode me avisar"
            sub="Na hora marcada e, nas cobranças, na véspera às 19h"
            valor={ajustes.notificacoesLigadas}
            mudar={ligarAvisos}
          />
          <Linha
            titulo="Resumo do fim do dia"
            valor={ajustes.resumoLigado}
            mudar={(v) => mudarAjustes({ resumoLigado: v })}
          />
          {ajustes.resumoLigado && (
            <View style={styles.horas}>
              {HORAS.map((h) => (
                <Chip key={h} rotulo={`${h}h`} ativo={ajustes.horaResumo === h} onPress={() => mudarAjustes({ horaResumo: h })} />
              ))}
            </View>
          )}
          <Linha
            titulo="Ideias de volta no domingo"
            sub="Às 10h, ele te lembra das ideias guardadas"
            valor={ajustes.ideiasDomingo}
            mudar={(v) => mudarAjustes({ ideiasDomingo: v })}
          />
          {ajustes.notificacoesLigadas && (
            <Botao
              rotulo="Testar um aviso (chega em 5s)"
              tipo="secundario"
              onPress={() => {
                avisoDeTeste('🌵 Oxe, funcionou!', `${ajustes.nome ? ajustes.nome + ', é' : 'É'} assim que eu vou te lembrar das coisas, visse?`);
                setAviso('Aviso agendado. Pode sair do app que ele chega 😉');
              }}
            />
          )}
          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}
        </Cartao>

        <Rotulo>Voz</Rotulo>
        <Cartao>
          <Text style={styles.linhaSub}>
            {vozDisponivel
              ? 'Toque no Mandacaru ou no 🎤 e fale. O reconhecimento é feito pelo próprio celular.'
              : 'Nesta versão de teste, use o 🎤 do teclado para falar. A voz direto no app funciona na versão instalada.'}
          </Text>
        </Cartao>

        <Rotulo>Privacidade</Rotulo>
        <Cartao estilo={{ gap: 12 }}>
          <Text style={styles.linhaSub}>
            Tudo o que tu me conta fica só neste celular. Sem conta, sem servidor, sem ninguém lendo. 🔒
          </Text>
          <Botao
            rotulo={confirmarApagar ? `Toque de novo para apagar ${itens.length} itens` : 'Apagar tudo que guardei'}
            tipo={confirmarApagar ? 'perigo' : 'secundario'}
            desativado={itens.length === 0}
            onPress={() => {
              if (confirmarApagar) {
                apagarTudo();
                setConfirmarApagar(false);
              } else setConfirmarApagar(true);
            }}
          />
        </Cartao>

        <Text style={styles.versao}>Mandacaru · versão 1 · feito com 💚 em Pernambuco</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { fontSize: 28, fontWeight: '800', color: cores.texto, paddingHorizontal: 16, paddingTop: 12 },
  campo: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  linhaTitulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  linhaSub: { fontSize: 14, color: cores.texto2, lineHeight: 20 },
  horas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  aviso: { color: cores.verdeEscuro, fontSize: 14 },
  versao: { color: cores.texto2, fontSize: 12, textAlign: 'center', marginTop: 28 },
});
