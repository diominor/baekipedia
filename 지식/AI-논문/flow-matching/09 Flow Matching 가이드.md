# Flow Matching 가이드

- 기록일: 2026-12-03
- 출처: Yaron Lipman, Marton Havasi, Peter Holderrieth, Neta Shaul, Matt Le, Brian Karrer, Ricky T. Q. Chen, David Lopez-Paz, Heli Ben-Hamu, Itai Gat. Flow Matching Guide and Code. arXiv:2412.06264, 2024-12-09. https://arxiv.org/abs/2412.06264
- 관련: [[01 흐름 매칭 개요|흐름 매칭 개요]] [[04 Flow Matching|Flow Matching]] [[11 이산 흐름 매칭|이산 흐름 매칭]] [[10 리만 흐름 매칭|리만 흐름 매칭]]
- 태그: #AI논문 #흐름매칭 #가이드

2024년 말의 안내서다. 흐름 매칭의 수식, 설계 선택, 확장을 한곳에 모으고, 예제가 있는 PyTorch 패키지를 붙인다.

## 무엇을 위한 논문인가

초록은 흐름 매칭이 이미지, 영상, 오디오, 음성, 생체 구조에서 쓰이며, 그 분야에서 최고 수준에 이르렀다고 말한다. 그 문장은 가이드의 주장이다. 어떤 데이터에서 어떤 점수인지는 여기 옮기지 않는다.

읽을 때는 새 정리를 기대하기보다, [[04 Flow Matching|Flow Matching]]의 조건부 경로, [[05 Rectified Flow|Rectified Flow]]의 직선, [[07 확률적 보간, 흐름과 확산의 통합|확률적 보간, 흐름과 확산의 통합]]의 잡음 항, [[08 OT-CFM|OT-CFM]]의 결합이 가이드 안에서 어떻게 갈라지는지를 보면 된다. 이산 확장은 [[11 이산 흐름 매칭|이산 흐름 매칭]]과 저자가 겹친다.

## 비유

같은 도로를 낸 사람들이, 나중에 도로 설계 선택과 시공 코드를 한 매뉴얼로 묶은 것이다. 매뉴얼이 도로를 대체하지는 않는다. 처음 증명은 [[04 Flow Matching|Flow Matching]]과 [[05 Rectified Flow|Rectified Flow]]에 있다.

## 내 말로 다시 설명하기

1. 이 논문에서 손실을 처음 증명하나? 아니다. 복습과 코드다. 기울기 동치는 [[04 Flow Matching|Flow Matching]] 정리 2가 먼저다.
2. 왜 읽나? 확률 경로, $\sigma_{\min}$, 결합, 솔버 걸음 같은 선택을 한 표로 보기 위해서다.
3. 최고 수준이라는 말은? 초록의 문장이다. 숫자를 확인하지 않았으니 점수로 적지 않는다.

이전: [[08 OT-CFM|OT-CFM]] · 다음: [[10 리만 흐름 매칭|리만 흐름 매칭]]
