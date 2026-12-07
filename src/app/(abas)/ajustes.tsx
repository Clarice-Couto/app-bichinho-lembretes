import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icone, type NomeIcone } from '../../componentes/Icone';
import { Botao, Cabecalho, Chip, Grupo, Rotulo, estiloCampo } from '../../componentes/ui';
import { useGuardados } from '../../estado/guardados';
import { avisoDeTeste, pedirPermissao } from '../../lembretes/notificacoes';
import { cores, fontes, texto } from '../../tema';
import { vozDisponivel } from '../../voz/useVoz';

const HORAS = [18, 19, 20, 21, 22];

function Linha({ titulo, sub, valor, mudar }: { titulo: string; sub?: string; valor: boolean; mudar: (v: boolean) => void }) {
  return (
    <View style={styles.linha}>
      <View style={{ flex: 1 }}>
        <Text style={styles.linhaTitulo}>{titulo}</Text>
        {sub && <Text style={styles.linhaSub}>{sub}</Text>}
      </View>
      <Switch value={valor} onValueChange={mudar} trackColor={{ true: cores.verde, false: cores.borda }} thumbColor="#fff" {...({ activeThumbColor: '#fff' } as object)} />
    </View>
  );
}

function Info({ icone, texto: t }: { icone: NomeIcone; texto: string }) {
  return (
    <View style={[styles.linha, { alignItems: 'flex-start' }]}>
      <Icone nome={icone} tamanho={20} cor={cores.texto2} />
      <Text style={[texto.apoio, { flex: 1 }]}>{t}</Text>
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
      <Cabecalho titulo="Ajustes" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        <Rotulo estilo={{ marginTop: 12 }}>Teu nome</Rotulo>
        <TextInput
          style={styles.campo}
          value={ajustes.nome}
          onChangeText={(nome) => mudarAjustes({ nome: nome.slice(0, 30) })}
          placeholder="Como o Mandacaru te chama?"
          placeholderTextColor={cores.texto2}
        />

        <Rotulo>Avisos</Rotulo>
        <Grupo>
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
              <Text style={texto.apoio}>Horário</Text>
              <View style={styles.horasChips}>
                {HORAS.map((h) => (
                  <Chip key={h} rotulo={`${h}h`} ativo={ajustes.horaResumo === h} onPress={() => mudarAjustes({ horaResumo: h })} />
                ))}
              </View>
            </View>
          )}
          <Linha
            titulo="Ideias de volta no domingo"
            sub="Às 10h, ele te lembra das ideias guardadas"
            valor={ajustes.ideiasDomingo}
            mudar={(v) => mudarAjustes({ ideiasDomingo: v })}
          />
          {ajustes.notificacoesLigadas && (
            <View style={styles.linha}>
              <Botao
                rotulo="Testar um aviso"
                icone="sino"
                tipo="texto"
                onPress={() => {
                  avisoDeTeste('Oxe, funcionou!', `${ajustes.nome ? ajustes.nome + ', é' : 'É'} assim que eu vou te lembrar das coisas, visse?`);
                  setAviso('Aviso agendado para daqui a 5 segundos. Pode sair do app.');
                }}
              />
            </View>
          )}
        </Grupo>
        {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

        <Rotulo>Voz</Rotulo>
        <Grupo>
          <Info
            icone="microfone"
            texto={
              vozDisponivel
                ? 'Toque no Mandacaru ou no microfone e fale. O reconhecimento é feito pelo próprio celular.'
                : 'Nesta versão de teste, use o microfone do teclado para falar. A voz direto no app funciona na versão instalada.'
            }
          />
        </Grupo>

        <Rotulo>Privacidade</Rotulo>
        <Grupo>
          <Info icone="cadeado" texto="Tudo o que tu me conta fica só neste celular. Sem conta, sem servidor, sem ninguém lendo." />
        </Grupo>
        <View style={{ marginTop: 12 }}>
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
        </View>

        <Text style={styles.versao}>Mandacaru · versão 1.0 · feito em Pernambuco</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  campo: { ...estiloCampo },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13, minHeight: 52 },
  linhaTitulo: { fontSize: 16, fontFamily: fontes.medio, color: cores.texto },
  linhaSub: { ...texto.apoio, fontSize: 13, lineHeight: 18, marginTop: 2 },
  horas: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  horasChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  aviso: { ...texto.apoio, color: cores.verdeEscuro, marginTop: 8, paddingHorizontal: 4 },
  versao: { ...texto.pequeno, color: cores.texto3, textAlign: 'center', marginTop: 32 },
});
