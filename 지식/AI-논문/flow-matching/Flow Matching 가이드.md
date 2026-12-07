# Flow Matching 가이드

- 기록일: 2026-12-03
- 출처: Yaron Lipman, Marton Havasi, Peter Holderrieth, Neta Shaul, Matt Le, Brian Karrer, Ricky T. Q. Chen, David Lopez-Paz, Heli Ben-Hamu, Itai Gat. Flow Matching Guide and Code. arXiv:2412.06264, 2024-12-09. https://arxiv.org/abs/2412.06264
- 관련: [[흐름 매칭 개요]] [[Flow Matching]] [[이산 흐름 매칭]] [[리만 흐름 매칭]]
- 태그: #AI논문 #흐름매칭 #가이드

2024년 말의 안내서다. flow matching의 수식, 설계 선택, 확장을 한곳에 모으고 예제가 있는 PyTorch 패키지를 붙인다.

## 무엇을 위한 논문인가

초록은 flow matching이 이미지, 영상, 오디오, 음성, 생체 구조에서 쓰이며 그 분야에서 최고 수준에 이르렀다고 말한다. 그 문장은 가이드의 주장이다. 어떤 데이터에서 어떤 점수인지는 여기 옮기지 않는다.

읽을 때는 새 정리를 기대하기보다, [[Flow Matching]]의 conditional path, [[Rectified Flow]]의 직선, [[확률적 보간, 흐름과 확산의 통합]]의 noise 항, [[OT-CFM]]의 coupling이 가이드 안에서 어떻게 갈라지는지를 보면 된다. discrete 확장은 [[이산 흐름 매칭]]과 저자가 겹친다.

## 비유

같은 도로를 낸 사람들이, 나중에 도로 설계 선택과 시공 코드를 한 매뉴얼로 묶은 것이다. 매뉴얼이 도로를 대체하지는 않는다. 처음 증명은 [[Flow Matching]]과 [[Rectified Flow]]에 있다.

## 파인만식 정리

flow matching 계보의 수식, 설계 선택, 확장을 한 권에 묶고 예제가 있는 PyTorch 패키지를 붙인 매뉴얼이다. 새 정리를 찾으러 펼칠 문서는 아니다.

flow matching은 경로를 정하고 그 경로의 속도를 regression으로 맞추는 방법이다. 경로와 pair를 무엇으로 두느냐에 따라 갈래가 나뉜다. [[Flow Matching]]의 conditional path, [[Rectified Flow]]의 직선, [[확률적 보간, 흐름과 확산의 통합]]의 noise 항, [[OT-CFM]]의 coupling이 그 갈래다. 가이드는 이 선택들이 한 안내서 안에서 어떻게 갈라지는지 보여 주고, probability path, $\sigma_{\min}$, coupling, solver step을 나란히 놓는다. 처음 증명은 원 논문에서 보고, 무엇을 골라 코드로 옮길지 정할 때 이 가이드를 편다.

### 스스로 묻고 답하기

1. 이 논문에서 loss를 처음 증명하나? 아니다. 복습과 코드다. gradient 동치는 [[Flow Matching]] 정리 2가 먼저다.
2. 왜 읽나? probability path, $\sigma_{\min}$, coupling, solver step 같은 선택을 한 표로 보기 위해서다.
3. 최고 수준이라는 말은? 초록의 문장이다. 숫자를 확인하지 않았으니 점수로 적지 않는다.

### 아직 막히는 곳

- probability path, $\sigma_{\min}$, coupling, solver step 가운데 무엇을 어떤 기준으로 고르라고 가이드가 권하나? 노트는 선택지 이름만 적었다.
- 초록이 말하는 최고 수준은 어느 데이터에서 어떤 점수인가? 숫자를 확인하지 않아 노트에 없다.
