---
layout: post
title: "LLM의 기억이 HBM에서 흘러넘치기 시작했다: 서빙 메모리 계층 2025-2028"
categories: [AI, Memory, Storage]
description: "KV 캐시가 문맥만큼 자라면서 HBM을 넘치기 시작했다. HBF와 CXL 풀과 NVIDIA CMX가 각자 그리는 계층 지도, 16편의 논문이 공통으로 말하는 '준비 타이밍'의 발견, 그리고 아직 주인 없는 자리까지. 2026-11-29 기준 근거와 함께 정리했다."
keywords: [KV 캐시, 메모리 계층, HBF, CXL, CMX, LLM 서빙, HBM, NVIDIA, SK하이닉스, 삼성전자, 샌디스크, 문맥 저장]
toc: true
toc_sticky: true
---

> 2026-11-29 기준의 산업 분석이다. 내부 조사 노트를 다듬어 공개했다.  
>
> 근거 표시  
> ● 발표·확인  
> ◐ 발표된 계획 일정  
> △ 기관·기업 추정  
> ★ 미확정  
>
> 참고자료 링크는 글 끝에 모았다.

## 문맥이 커지면 기억의 월세가 올라간다

LLM 서빙에서 진짜 비용이 연산에서 기억으로 넘어가고 있다. 트랜스포머는 프롬프트를 처리하며 Key와 Value 벡터를 저장하고 다음 토큰을 만들 때마다 이 저장값을 다시 읽는다. 이것이 KV 캐시다. 미리 계산해 둔 덕분에 같은 문맥을 다시 계산하지 않아도 되지만, 저장 공간은 문맥 길이에 정확히 비례해 자란다.

문제는 문맥의 길이가 폭증하고 있다는 것이다. 챗봇의 다중 턴 대화, 긴 문서 요약, 그리고 단계를 거듭하는 에이전트는 이전 토큰 전체를 들고 다니면서 캐시를 계속 키운다. 프리페치 서버와 디코드 서버를 분리하는 PD 분리 아키텍처조차 캐시를 서버 사이에 옮겨 다녀야 해서 메모리 계층의 필요를 더 키운다.

<figure>
<img src="/assets/images/posts/memory-tier-outlook/fig3-kv-growth.svg" alt="프롬프트 토큰 t1부터 t6까지 prefill이 KV 캐시 여섯 칸을 만들고 decode에서 토큰마다 한 칸씩 추가되는 모습, 그리고 GPU HBM과 서버 DRAM, CXL 메모리 풀, SSD와 CMX, 공유 저장 계층으로 내려가는 오프로드와 다시 올라오는 프리페치 화살표" />
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 1. KV 캐시는 문맥 길이에 비례해 자라고 HBM을 넘친 것은 아래 계층으로 내려갔다가 필요할 때 다시 올라온다</figcaption>
</figure>

기억의 최상층인 HBM은 빠르지만 비싸고 좁다. ● DDR5 가격은 2021년보다 300% 올랐고(Hyperion), ● 2027년 중반까지 신규 메모리 캐퍼시티가 온라인에 붙지 않는다는 전망도 있다(Hyperion). 그래서 응답은 뻗어나가는데 기억이 못 따라가는 상황이 벌어진다. 산업의 답은 컴퓨터가 늘 해온 답과 같은데 계층이다. 빠르고 비싼 층에서 시작해 느리고 저렴한 층으로 내려가는 사다리를 만드는 것.

NVIDIA는 이 사다리에 이름을 붙였다. G1은 GPU 안의 HBM, G2는 서버 DRAM, G3은 SSD, G4는 공유 저장이다. 그리고 2026년 3월 CMX 발표에서 G3.5라는 새 칸을 하나 넣었는데 이것이 흥미의 시작이다. 메모리 회사들이 이 사다리의 각 층에 자기 매체를 올리려고 움직이고 있고, 그 움직임이 2025년 하반기부터 2028년까지 하나의 흐름을 이루고 있다.

## 네 패의 타임라인

전체 흐름부터 보자. 2026년 4분기까지는 원문으로 확인된 발표와 보도이고 그 오른쪽은 회사가 밝힌 일정과 기관의 추정이다. 점선 너머는 아직 오지 않은 구간이다.

<figure>
<object id="fig-timeline-obj" type="image/svg+xml" data="/assets/images/posts/memory-tier-outlook/fig1-timeline.svg" style="width:100%;height:auto;aspect-ratio:2150/1784">
<img src="/assets/images/posts/memory-tier-outlook/fig1-timeline.svg" alt="AI 서빙 메모리 계층 전망 타임라인 2025년 3분기부터 2028년까지. HBF 표준화와 규격과 샘플 일정, CXL 메모리 풀의 MARS와 CMM 동향, NVIDIA CMX와 DDN 분산 KV 캐시와 서빙 스택 논문들, DDR5 가격과 낸드 수요 같은 시장 지표, 그리고 마지막 레인의 소프트웨어 공백기 추정이 발표·확인·계획·전망·미확정 표시와 함께 배열된다" />
</object>
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 2. 서빙 메모리 계층 전망 타임라인으로 상자를 클릭하면 원문 출처가 열리고 휠과 버튼으로 확대할 수 있다</figcaption>
</figure>

타임라인을 관통하는 패가 넷 있다. HBF가 NAND를 가속기 곁으로 끌어올리려는 첫 패, CXL로 메모리를 랙 단위로 묶으려는 둘째 패, NVIDIA가 문맥 저장의 컨트롤 포인트를 소프트웨어로 쥐려는 셋째 패, 그리고 시장이 이 모든 것을 밀어붙이는 넷째 패다. 순서대로 보자.

## HBF, NAND의 상승 시도

HBF는 NAND 플래시를 HBM처럼 가속기에 직결하자는 구상이다. ● 2025년 8월 SK하이닉스와 샌디스크가 표준화 협력을 시작했고, ● 2026년 8월 FMS에서 첫 규격 초안이 나왔다. 최대 512GB, 대역폭은 약 0.4에서 3.0TB/s, 인터페이스에 UCIe를 채택했다. 컨소시엄에 Google과 Tenstorrent가 붙었다. ● 샌디스크는 2026년 3분기에 첫 HBF 메모리 다이를 테이프아웃했고 ◐ 2027년에 샘플, ◐ SK하이닉스는 2028년 초에 HBF Cube 샘플을 계획 중이다.

구조는 그림과 같다. HBM이 DRAM 다이를 로직 위에 적층하듯, HBF는 NAND 다이를 로직 위에 쌓아 올린다. 비휘발성이라 문맥을 전원이 꺼져도 들고 있을 수 있고, 용량당 제조원가가 HBM4의 10% 수준이라는 보도가 있다.

<figure>
<img src="/assets/images/posts/memory-tier-outlook/fig4-hbm-hbf.svg" alt="HBM은 DRAM 다이를 TSV로 로직 다이 위에 적층한 휘발성 구조이고 HBF는 NAND 다이를 TSV로 로직 다이 위에 적층해 가속기에 붙인 비휘발성 구조라는 비교 단면도" />
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 3. HBM이 DRAM 적층이라면 HBF는 NAND 적층으로 같은 패키지 문법을 플래시에 옮긴 것이다</figcaption>
</figure>

그런데 2028년 양산이라는 문구는 조심스럽게 읽어야 한다. △ 양산 시점은 기업 발표가 아니라 언론의 전망이고 회사가 밝힌 것은 샘플 일정까지다. ★ 더 중요한 걸림돌은 채택이다. NVIDIA는 HBF 채택 계획을 발표한 적이 없고 키옥시아는 컨소시엄에 불참했다. 인텔과 AMD와 마이크론과 삼성도 창립 멤버가 아니다. 가속기 회사가 사다리의 G1 자리를 HBF에 내주지 않으면 HBF의 주 시장은 Google의 TPU나 Tenstorrent 같은 자체 가속기 쪽으로 좁아진다.

하이닉스의 논문들은 이 약점을 숨기지 않는다. 오히려 정면으로 측정해서 공개했다. H3 논문은 HBF가 지연과 쓰기 수명과 전력에서 약하니 읽기 전용 데이터만 HBF에 두는 하이브리드를 제안했고, SparseTier 논문은 HBF의 대역폭이 용량에 비례하지 않는다는 관찰에서 희소 어텐션과 데이터 인지 배치를 곁들였다. 약점을 아는 사람이 가장 정확하게 말한다는 원칙이 여기서도 통했다.

## CXL 풀, 랙을 하나의 메모리로

둘째 패는 메모리를 서버를 넘어 랙 단위로 묶는 것이다. ● SK하이닉스가 2026년 10월 OCP에서 시연한 MARS가 대표적이다. 구조는 명료하다. 랙 안에서는 CXL로 메모리를 복사 없이 공유하고 랙 밖으로는 RDMA로 확장한다. 하이닉스가 스스로 붙인 태그가 Pathfinding이라는 점도 솔직하다. 상용 제품 선언이 아니라 길 찾기라는 뜻이다. ● SC26에서는 MARS를 HPC 시스템에 실제로 전시하며 실서비스 검증을 계속한다고 밝혔다.

<figure>
<img src="/assets/images/posts/memory-tier-outlook/fig5-cxl-rack.svg" alt="랙 A와 랙 B에 걸친 CXL 메모리 풀 구조로 prefill 서버와 decode 서버와 CPU 서버가 랙 안에서는 CXL 패브릭으로 메모리 풀에 붙고 랙 사이는 RDMA로 이어진다" />
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 4. MARS가 그린 랙 구조로 랙 안은 CXL 공유이고 랙 밖은 RDMA 확장이다</figcaption>
</figure>

삼성은 CMM-D와 CMM-H와 CMM-B와 CMM-MP를 논문으로 비교 평가할 만큼 손에 든 카드가 여러 장이고, CMM-MP에서는 CXL에 이더넷을 결합한 목적형 풀링 장치를 제안했다. 패브릭에 묶이지 않으려는 계산이 읽힌다. CXL 스위치 생태계가 늦는 동안 이더넷 경로를 들고 가는 것이다. ● AMD와의 CMM-D 풀링 공동 검증도 OCP에서 발표됐다.

다만 이 패에도 시계가 느리게 간다. ● 삼성의 CXL 3.1 기반 CMM-D 3.0 양산은 인텔과 AMD의 CXL 3.1 CPU 출시 지연 때문에 밀렸고, ● 2026년 7월에는 메모리 3사가 CXL 컨트롤러 자체개발을 중단했다는 보도가 나왔다. 컨트롤러와 스위치 같은 하드웨어 부품 자리는 몬타지와 아스테라랩스 같은 전문 팹리스가 이미 차지하고 있어서 메모리 제조사조차 물러난 것이다. 이 관찰은 뒤에서 다시 중요해진다.

## NVIDIA가 그린 지도

셋째 패의 주인은 매체를 만들지 않는다. ● NVIDIA는 2026년 3월 CMX를 발표하며 문맥 저장이라는 이름으로 G3.5 칸을 사다리에 새로 넣었다. 이더넷에 붙은 플래시 계층이고 BlueField-4와 함께 Dynamo의 KV 블록 매니저와 NIXL과 DOCA Memos와 Grove가 짝을 이룬다. ● Vera CPU가 CXL 3.1을 지원할 예정이고, HBF 컨소시엄에는 가입하지 않았다.

이 배치가 말하는 전략은 분명하다. 매체는 메모리 회사의 몫으로 남겨두되 문맥 계층의 컨트롤 포인트를 자기 소프트웨어 스택 안에 둔다. NVIDIA가 G1부터 G4까지 층 이름을 붙인 것 자체가 지도를 그린 것이고 메모리 회사들은 각자의 충을 그 지도 위에 놓으려 한다. 하이닉스의 논문들이 vLLM과 LMCache와 SGLang을 구현 대상으로 삼는 것도 같은 지도 위에서 움직이는 것이다. ● DDN은 GTC 프리뷰 뒤 ISC 2026에서 Dynamo와 통합된 분산 KV 캐시를 정식 출시했다. G3.5의 실체가 스토리지 쪽에서 먼저 상품화되고 있다.

## 논문 16편이 공통으로 말하는 것

여기까지가 기업의 발표와 제안이라면 논문들은 그 아래에서 훨씬 흥미로운 공통 발견을 한다. 2026년에 나온 관련 논문을 표로 모았다.

| 논문 | 게재 | 소속 | 한 줄 요지 |
|---|---|---|---|
| [CMM-H PMEM](https://ieeexplore.ieee.org/ielx8/10208/11321093/11415655.pdf?arnumber=11415655) | IEEE CAL 25(1) | 삼성 | DRAM+NAND 결합 CMM-H 평가. 최대 1억 랜덤 읽기 IOPS |
| [H3](https://research.skhynix.com/publications/detail/seq/116) | IEEE CAL | SK하이닉스 | 읽기 전용 데이터를 HBF에. HBF는 지연·쓰기 수명·전력이 약점 |
| [CMM-Ax](https://research.skhynix.com/blog/insights/detail/toward-deployable-cxl-pnm-the-cmm-ax-prototype-and-software-stack) | IEEE TC | SK하이닉스 | FPGA 기반 CXL Type-3. 4.54배 처리량, 쿼리당 에너지 5.56배 절감 |
| [ITME](https://arxiv.org/abs/2606.12556) | arXiv 2606.12556 | SK hynix | CXL 하이브리드를 TB급 바이트 주소 원격 메모리로 |
| [Prompt Caching on Flash](https://research.skhynix.com/publications/detail/seq/118) | IEEE CAL | SK하이닉스 | SSD 병렬성으로 TTFT 42%↓, 내부 병렬성으로 추가 45%↓ |
| [HyMCache](https://arxiv.org/abs/2607.18141) | arXiv 2607.18141 | SK hynix America + Virginia Tech | LMCache 대비 3.0배. Mooncake보다 30% 낮지만 DRAM 16배 절약 |
| [PLoRA](https://arxiv.org/abs/2608.05483) | arXiv 2608.05483 | UCSD 등 + 삼성 | 풀드 메모리의 근접 연산으로 멀티-LoRA 서빙 |
| [LLM KV Cache Storage Using CXL Memory](https://www.computer.org/csdl/api/v1/periodical/trans/ca/2026/02/11642129/2iSPsYOsLx6/download-article/pdf) | IEEE CAL 25(2) | 삼성 | CMM 4종을 vLLM+LMCache로 비교 |
| [LM-CXD](https://arxiv.org/abs/2609.26828) | arXiv 2609.26828 | 서강대·삼성·ETRI | 일반 CXL-SSD는 DRAM보다 약 3배 느리고 NVMe보다 빠르지 않음 |
| [TempoKV](https://arxiv.org/abs/2609.35065) | arXiv 2609.35065 | 삼성 | 논리적 KV 적중은 꺼낼 준비 완료가 아니다. 준비 타이밍 계층 |
| [CMM-MP](https://arxiv.org/abs/2610.22716) | arXiv 2610.22716 | 삼성 | CXL과 이더넷을 결합한 목적형 풀링 장치 |
| [VS-Flash](https://arxiv.org/abs/2610.26960) | arXiv 2610.26960 | 삼성 | 플래시 위 벡터 검색, 연산 위치를 런타임에 선택 |
| [SparseTier](https://research.skhynix.com/publications/next-gen-memory-storage-solution) | IEEE CAL | SK하이닉스 | HBF 대역폭은 용량에 비례하지 않는다. 희소 어텐션과 배치 |
| [CANNON](https://research.skhynix.com/publications/detail/seq/119) | DAC 2026 | SK하이닉스 | 실제 CXL 하드웨어에서 완전 오프로드된 ANN 검색 |
| [ANOR](https://arxiv.org/abs/2611.30417) | arXiv 2611.30417 | KAIST·SK hynix·Penn State | GPU-PNM 계층의 희소 어텐션 |

<figure>
<img src="/assets/images/posts/memory-tier-outlook/fig6-request-flow.svg" alt="요청 접수부터 KV 캐시 확인과 prefill과 decode를 거치는 흐름에서 준비가 늦으면 KV를 아래 계층에서 기다리는 동안 응답이 밀리는 모습과 준비 타이밍이 빠르면 흐름이 끊기지 않는 모습" />
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 5. 요청 처리 흐름에서 준비 타이밍이 늦으면 아래 계층의 지연이 그대로 응답에 새어 나온다</figcaption>
</figure>

공통 발견을 한 문장으로 압축하면 주소만 메모리처럼 보여도 빨라지지 않는다는 것이다. CXL로 원격 메모리에 바이트 주소를 붙여도 실제 지연은 남아 있고, SSD에 메모리 시맨틱을 입혀도 꺼내는 데 시간이 걸린다. TempoKV는 이를 논리적 적중과 준비 완료의 구분으로 정식화했다. 캐시에 KV가 있다고 기록되어 있어도 회로가 그것을 꺼내 다시 올릴 준비를 마쳐야 비로소 빠르다.

그래서 하이닉스와 삼성의 논문들이 전부 같은 방향으로 기울어 있다. HyMCache와 ITME는 서빙 스택이 장치 안의 DRAM 캐시를 미리 채우는 API를 만들었고, TempoKV는 준비 타이밍을 맞추는 계층을 제안했고, LM-CXD는 서빙 엔진과 장치 사이의 시맨틱 갭을 메우는 관리자를 만들었다. 제어의 실체가 매체가 아니라 무엇을 언제 미리 올릴지 정하는 소프트웨어라는 것을 네 편이 저마다 다른 어휘로 같은 결론에 도착한 것이다.

LM-CXD의 측정은 특히 가치 있다. 공동 연구진이 일반 CXL-SSD를 측정해 로컬 DRAM보다 약 3배 느리고 NVMe보다 빠르지 않다는 결과를 공개했다. 자기 진영의 계층을 팔기 위한 논문에서 자기 진영의 약점을 숫자로 밝힌 것이다. HyMCache의 회계도 같은 결이다. Mooncake보다 성능이 30% 낮다고 쓰되 DRAM을 16배 적게 쓴다고 대비했다. 숨기는 대신 거래 조건을 적는 방식이 이 분야 논문들이 신뢰를 얻는 길이다.

## 아직 주인 없는 자리

네 편의 논문이 같은 문제를 다루면서 저마다 다른 인터페이스를 만들었다는 사실 자체가 다음 이야기다. HyMCache의 API와 ITME의 프리페치 인터페이스와 TempoKV와 LM-CXD는 서로 호환되지 않는다. NVIDIA는 자기 스택에 맞추고 메모리 회사들은 각자 SDK를 낸다. 누가 이기든 표준이 아니라는 뜻이다.

<figure>
<object id="fig-company-map-obj" type="image/svg+xml" data="/assets/images/posts/memory-tier-outlook/fig2-company-map.svg" style="width:100%;height:auto;aspect-ratio:2440/1116">
<img src="/assets/images/posts/memory-tier-outlook/fig2-company-map.svg" alt="SK하이닉스와 삼성전자와 NVIDIA와 샌디스크·키옥시아가 매체와 장치와 패브릭과 서빙 스택의 어느 층에 서 있는지 보여주는 회사별 지도로 확인된 발표와 논문은 칩으로, 주력 이동 방향은 점선 화살표로, 오른쪽 열은 아직 주인 없는 자리로 표시된다" />
</object>
<figcaption style="font-size:13px;color:#8b949e;text-align:center;margin-top:8px">그림 6. 어느 회사가 어느 층에 서서 어디로 움직이는지의 지도</figcaption>
</figure>

업계가 아직 답을 못 준 질문을 정리하면 셋이다. 첫째 인터페이스다. 서빙 엔진과 장치 사이의 약속이 네 편의 논문에서 네 갈래로 갈라져 있고 통일된 표준이 없다. 둘째 측정이다. 기업 발표 수치는 전부 자가 측정이고 서버 구성과 스위치 토폴로지와 지연이 미공개다. LM-CXD 같은 삼성 동맹의 내부 비판적 측정과 StorageReview의 현장 지적이 드문 예외다. 셋째 보증이다. 서버와 장치와 패브릭과 운영체제와 프레임워크의 조합이 함께 동작한다는 확인 체계가 없다. 검증된 조합 목록 같은 것이 아직 없다.

이 공백을 외부에서 채우려는 신호도 있다. ● SK하이닉스의 R&D 도전보상제는 5년 1000억 원 규모로 협력사 대상이고, 내년부터는 협력사가 기술을 직접 제안하는 개방형 혁신을 더할 계획이라고 밝혔다. 자기 논문들로 소프트웨어의 중요성을 확인한 회사가 그 소프트웨어의 아이디어를 밖에서 조달하겠다는 표현으로 읽힌다.

## 특허가 말해주는 방향

논문이 현재라면 특허는 방향감이다. 원문을 열어 확인한 열 건을 표로 남긴다.

| 공개번호 | 출원인 | 방향 | 요지 |
|---|---|---|---|
| [US20260228532A1](https://patents.google.com/patent/US20260228532A1/en) | 삼성전자 | KV 캐시 | Q와 K 텐서로 토큰 중요도를 정하는 KV 캐시 압축 |
| [WO2026063712A1](https://patents.google.com/patent/WO2026063712A1/en) | 삼성전자 | KV 캐시 | 사용자 질의 처리의 프롬프트·KV 캐시 재사용 |
| [WO2026015313A2](https://patents.google.com/patent/WO2026015313A2/en) | 삼성전자 | 근접 연산 | 적층 메모리와 처리 요소를 한 패키지에 둔 NMC |
| [US20260010797A1](https://patents.google.com/patent/US20260010797A1/en) | 삼성 SDS | KV 캐시 | 신경망으로 출력 길이를 예측해 캐시를 배정 |
| [CN121455858A](https://patents.google.com/patent/CN121455858A/en) | SK hynix | 근접 연산 | 추측 읽기 요청과 남은 시간에 맞춘 읽기 버퍼 |
| [US20260020255A1](https://patents.google.com/patent/US20260020255A1/en) | SK hynix | 근접 연산 | 앞뒤 메모리 패키지와 모듈 컨트롤러를 갖춘 모듈 |
| [US20260056658A1](https://patents.google.com/patent/US20260056658A1/en) | SK hynix | 근접 연산 | 단위 압축과 병렬 압축 해제 |
| [US20260003499A1](https://patents.google.com/patent/US20260003499A1/en) | SK hynix | 근접 연산 | 압축 저장 영역과 빈 영역의 큐 관리 |
| [US20260006802A1](https://patents.google.com/patent/US20260006802A1/en) | SanDisk | HBF 적층 | NAND와 컨트롤러 본딩 조립체의 TSV 수직 적층 |
| [US20260130282A1](https://patents.google.com/patent/US20260130282A1/en) | SanDisk | HBF 적층 | TSV를 가드 링으로 보호한 적층 구조 |

청구항을 열지 못한 서지 후보 일곱 건은 아래 표에 링크만 남긴다. 출원인과 날짜는 Patsnap 페이지 기준이고 내용은 검색 색인의 발췌가 근거다.

| 공개번호 | 출원인 | 제목 | 신청·우선일 | 공개일 |
|---|---|---|---|---|
| [KR20250016370A](https://patents.google.com/patent/KR20250016370A/en) | 삼성전자 | CXL device and computing system | 신청 2025-01-14 | 2025-02-03 |
| [CN120930785A](https://patents.google.com/patent/CN120930785A/en) | 삼성전자 중국 반도체 | Key value storage method and host device | 신청 2025-07-24 | 2025-11-11 |
| [CN121562801A](https://patents.google.com/patent/CN121562801A/en) | 삼성전자 중국 반도체 | Inference system and inference method | 신청 2025-11-17 | 2026-02-24 |
| [CN121997983A](https://patents.google.com/patent/CN121997983A/en) | 삼성전자 중국 반도체 | Neural network model acceleration, PNM and GPU device | 신청 2025-12-24 | 2026-05-08 |
| [CN122261790A](https://patents.google.com/patent/CN122261790A/en) | 삼성전자 중국 반도체 | Method executed by memory expansion device | 신청 2026-02-05 | 2026-06-23 |
| [US12717727B2](https://patents.google.com/patent/US12717727B2/en) | SK hynix | Cluster system for sharing data using pooled memory | 우선 2024-06-20 | 2026-08-25 (등록) |
| [US20260086719A1](https://patents.google.com/patent/US20260086719A1/en) | SK hynix | Apparatus for improving compatibility of computer-memory link-based device | 우선 2024-09-25 | 2026-03-26 |

두 표를 겹쳐 보면 세 방향이 뚜렷이 읽힌다.

삼성전자는 KV 캐시의 저장과 관리에 집중한다. Q와 K 텐서로 토큰 중요도를 정해 K와 V를 클러스터로 묶는 압축 방법, 신경망으로 출력 토큰 길이를 예측해 캐시를 배정하는 학습형 관리자가 대표적이다. 계열사인 삼성 SDS 명의의 관리자 특허까지 포함하면 캐시 계층을 지능화하는 방향이 분명하다.

SK하이닉스는 장치의 준비 동작에 가깝다. 호스트의 추측 읽기 요청과 남은 시간 정보에 맞춰 데이터를 읽기 버퍼에 두는 메모리 시스템, 압축 저장 영역을 서비스 큐와 여유 버퍼로 관리하는 장치, 풀드 메모리의 공통 페이지 테이블을 둔 클러스터 시스템이 그것이다. 논문에서 나온 준비 타이밍의 문제를 하드웨어가 받는 쪽으로 읽힌다.

샌디스크는 HBF의 물리 구조를 쌓는다. NAND 다이와 컨트롤러 다이를 본딩해 TSV로 수직 적층한 조립체와, TSV를 가드 링으로 보호한 적층 구조가 특허 두 건으로 확인된다. 같은 가족 출원이 네 관할에 걸쳐 있다는 점에서 이 방향이 회사의 본심이다.

주의할 것은 특허가 등록 여부와 권리 범위의 확인이 아니라 방향 읽기의 재료라는 점이다. 서지 정보만 확인하고 청구항을 열지 못한 후보들도 있었다. 원문을 열 수 없는 것은 원문을 열 수 없다고 적어두는 것이 이 글의 규칙이다.

## 시장이 이 모든 것을 미는 힘

기술만으로 이 흐름이 이렇게 빠르지 않다. ● DDR5 가격은 2021년보다 300% 올랐는데 문맥이 커지는 만큼 담아야 할 KV 캐시도 커진다. 사야 할 용량이 늘고 단가까지 오른 것이니 메모리가 서빙 비용의 큰 축이 되었고, 비싼 계층을 아끼려는 계층화의 동기도 여기서 온다. ● 샌디스크의 SSD 매출은 전년 동기 대비 378% 증가한 110억 달러를 기록했다. ● 2025년 HPC 지출은 17% 늘어 700억 달러를 넘었고 ◐ 2027년 데이터센터 낸드 수요가 40% 더 늘 것이란 전망이 샌디스크에게서 나왔다. △ 같은 회사는 2020년대 말에 KV 캐시가 AI 데이터센터 플래시 수요의 약 3분의 1을 차지할 것으로 본다.

이 읽기의 교훈은 한 가지다. 앞으로는 산 쪽이 아니라 타는 쪽의 문제다. 추론 서비스를 운영하는 입장에서 메모리 계층은 비용과 응답 지연의 문제로 직결되고, 공급 캐퍼가 2027년까지 안 풀린다면 그 사이의 선택지가 바로 이 글이 다룬 계층들이다. 2026년 11월 말 삼성과 하이닉스 주가가 AI 투자 우려로 7%대 하락한 날이 있었다는 것도 이 시장이 기대와 불안을 같이 담고 있다는 신호로 남는다.

## 읽을 때 주의할 것

이 분야의 문서를 읽는 사람을 위해 내가 조사하면서 적어둔 주의 목록을 그대로 남긴다.

하나, HBF 양산 시점의 2028은 언론 전망이지 기업 발표가 아니다. 샘플 일정만 회사가 밝혔다. 둘, 기업이 발표하는 성능 수치는 전부 자가 측정이고 측정 환경이 공개되지 않았다. 셋, 하이닉스 CMM-Ax의 Marvell 공동개발이라는 표현은 뉴스룸 원문에 없어서 이 글에서 뺐다. 넷, MARS의 TTFT 3~5배 개선이라는 수치는 뉴스룸이 아니라 전문지의 발표 요약에 있어서 타임라인에는 넣지 않았다. 다섯, 특허는 등록 여부와 권리 범위를 따로 확인하지 않았다.

타임라인의 ●가 어디까지인지 다시 세어보면 기준이 명확해진다. 2026년 4분기까지가 원문 확인의 영역이고 그 오른쪽은 계획과 추정이다. 이 글의 그림에서 점선을 그어둔 이유가 그것이다.

## 마치며

발표는 양산이 아니고 논문은 제품이 아니다. 이 글을 관통한 표시 규칙이 말하는 것도 결국 그것이다. 확인된 것과 계획된 것과 추정인 것을 구분해 적는 습관이 빨라지는 시장에서는 특히 중요하다.

지금까지의 이야기를 세 문장으로 접으면 NAND가 HBM의 문법을 빌려 상승을 시도 중이고 채택이 최대 관문이다. CXL은 랙을 메모리로 묶으려 하지만 컨트롤러와 패브릭의 시계가 느리다. 그리고 그 사이에서 정작 성능을 가르는 것은 매체가 아니라 무엇을 언제 어느 계층에 둘지 정하는 소프트웨어인데, 그 소프트웨어의 인터페이스가 아직 네 갈래로 갈라져 있다.

## 용어 정리

| 용어 | 뜻 |
|------|-----|
| KV 캐시 | 트랜스포머가 앞서 처리한 토큰의 Key와 Value 벡터를 모아둔 것. 문맥 길이에 비례해 커진다 |
| 문맥 | 모델이 한 번에 참고하는 입력과 대화 이력. NVIDIA는 CMX를 문맥 저장이라 부른다 |
| prefill·decode | 프롬프트를 한 번에 계산하는 단계와 토큰을 하나씩 만드는 단계. 둘을 나누는 것이 PD 분리다 |
| HBM | 로직 다이 위에 DRAM을 적층한 고대역폭 메모리. 빠르지만 비싸고 용량이 작다 |
| HBF | High Bandwidth Flash. NAND를 같은 문법으로 적층해 가속기에 직결하자는 비휘발성 고대역폭 메모리 구상 |
| CXL | 서버와 장치를 프로토콜 계층으로 잇는 인터커넥트. 메모리 풀링에 쓰인다 |
| CMM | 삼성의 CXL 메모리 모듈 라인업. D와 H와 B와 MP 등 변형이 있다 |
| MARS | SK하이닉스가 시연한 랙 규모 메모리 구조. 랙 안은 CXL, 랙 밖은 RDMA다 |
| CMX | NVIDIA의 문맥 저장 플랫폼. 이더넷에 붙은 플래시 계층 G3.5와 함께 움직인다 |
| G1~G4 | NVIDIA가 붙인 메모리 계층 분류. HBM, DRAM, SSD, 공유 저장. CXL 풀은 이 분류 밖이다 |
| UCIe | 칩렛 간 인터커넥트 표준. HBF 규격이 채택했다 |
| TTFT | 첫 토큰까지의 응답 시간. 준비 타이밍이 늦으면 이 수치가 곧장 나빠진다 |
| NDP·PNM | 데이터 근처에서 연산을 수행하는 구조. 풀드 메모리와 결합해 쓰인다 |
| DWPD | 하루 디스크 쓰기 허용량. 플래시 수명의 지표다 |
| LMCache·Mooncake | KV 캐시 관리의 대표 오픈소스와 상용 구현. 논문들의 비교 기준이다 |

## 참고자료

1차 근거는 각 사의 공식 발표들인데 HBF 표준화와 규격은 [SK하이닉스 뉴스룸 FMS 2026][hynix-fms]과 [샌디스크 보도자료][sandisk-hbf]에서, MARS와 OCP 발표는 [하이닉스 OCP 뉴스룸][hynix-ocp]과 [SC26 전시][hynix-sc26]에서 확인했다. 삼성의 OCP 발표는 [삼성 반도체 OCP 페이지][samsung-ocp]에 있다. NVIDIA CMX는 [기술 블로그][nvidia-cmx]가 원문이다.

논문은 각 링크가 원문이다. 이 글의 뼈대가 된 네 편은 [TempoKV][tempokv]와 [LM-CXD][lmcxd]와 [HyMCache][hymcache]와 [ITME][itme]이고, HBF의 약점을 직접 측정한 [H3][h3]과 [SparseTier][sparsetier]도 함께 읽을 만하다. 시장 수치의 근거는 [Hyperion 발표자료][hyperion]와 [Blocks & Files][bf]와 [TrendForce][trendforce]의 보도다.

[hynix-fms]: https://news.skhynix.com/en/hbf-at-fms-2026
[sandisk-hbf]: https://sandisk.com/company/newsroom/press-releases/2026/2026-08-03-Sandisk-and-sk-hynix-advance-global-standardization-of-hbf
[hynix-ocp]: https://news.skhynix.com/en/ocp-global-summit-2026/
[hynix-sc26]: https://news.skhynix.com/en/sc26-ai-hpc-exhibition/
[samsung-ocp]: https://semiconductor.samsung.com/events/ocp-2026/
[nvidia-cmx]: https://developer.nvidia.com/blog/introducing-nvidia-bluefield-4-powered-inference-context-memory-storage-platform-for-the-next-frontier-of-ai
[tempokv]: https://arxiv.org/abs/2609.35065
[lmcxd]: https://arxiv.org/abs/2609.26828
[hymcache]: https://arxiv.org/abs/2607.18141
[itme]: https://arxiv.org/abs/2606.12556
[h3]: https://research.skhynix.com/publications/detail/seq/116
[sparsetier]: https://research.skhynix.com/publications/next-gen-memory-storage-solution
[hyperion]: https://www.hpcuserforum.com/wp-content/uploads/2026/10/Mark_Nossokoff_New_Directions_in_Storage_and_Interconnects_Hyperion_Research_Oct_2026_HPC_UF_8f5e9ab027.pdf
[bf]: https://blocksandfiles.com/flash/2026/10/30/sandisks-flash-revenue-rocket-accelerates-some-more/5306734
[trendforce]: https://www.trendforce.com/news/2026/08/04/sk-hynix-sandisk-debut-hbf-standard-to-challenge-ai-memory-bottlenecks-with-google-tenstorrent-support/

<script src="/assets/vendor/svg-pan-zoom/svg-pan-zoom.min.js"></script>
<script src="/assets/js/figure-zoom.js"></script>
