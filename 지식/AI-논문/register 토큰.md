# register 토큰

- 기록일: 2026-11-30
- 출처: Timothée Darcet, Maxime Oquab, Julien Mairal, Piotr Bojanowski. Vision Transformers Need Registers. arXiv:2309.16588. https://arxiv.org/abs/2309.16588
- 관련: [[Vision Transformers Need Registers]] [[고노름 아티팩트 토큰]]
- 태그: #AI논문 #ViT #트랜스포머

register 토큰은 이미지와 무관하게 비전 트랜스포머 입력에 붙이는 학습 가능한 토큰이다. 모델이 내부 계산을 적어 둘 자리를 패치 밖에 마련하려고 넣는다. 출력에서는 버리고 CLS 토큰과 패치 토큰만 이미지 표현으로 쓴다.

이 토큰은 [[고노름 아티팩트 토큰]] 때문에 필요하다. 큰 모델은 정보가 적은 배경 패치를 그 용도로 다시 쓴다. 논문의 전체 실험은 [[Vision Transformers Need Registers]]에 있다.

## 넣는 위치

패치 임베딩 뒤에 CLS 토큰과 같은 방식으로 붙인다. 학습 때와 추론 때 모두, 트랜스포머를 나온 뒤 register 출력은 쓰지 않는다 (그림 6). 정보를 새로 주입하는 토큰도 아니고 그 출력값을 task의 답으로 쓰는 토큰도 아니다. NLP의 Memory Transformer가 비슷한 메모리 토큰을 먼저 썼다. 이 논문은 비전 트랜스포머가 이미 그 행동을 패치 안에서 하고 있으니 그 행동을 격리하자고 주장한다.

## 개수와 비용

DINOv2 ViT-L/14로 0, 1, 2, 4, 8, 16개를 비교했다 (그림 8). 눈에 보이는 아티팩트는 1개로 사라진다. dense prediction task에는 최적으로 보이는 개수가 있고 1개가 이득의 대부분이다. ImageNet 분류는 개수를 늘리면 더 오른다. 본 실험은 4개를 유지했다. 그림의 눈금 숫자는 확인한 HTML에 없다.

register 4개의 연산량 증가는 2% 미만이다. 16개면 최대 약 6%다. parameter 증가는 무시할 만하다 (그림 12).

## 학습 후 무엇이 바뀌나

DeiT-III(supervised 학습), OpenCLIP(text-image 학습), DINOv2(self-supervised 학습) 모두 출력 패치의 큰 norm outlier가 사라진다 (그림 7). 큰 norm은 register 안에 남는다 (그림 15).

Aircraft에서 토큰 종류별로 linear probing을 하면 outlier 패치가 하던 전역 정보 역할이 register로 옮겨 간다 (표 4). register 0개일 때 CLS 84.6, 보통 패치 15.5, outlier 73.3이다. 1개일 때 CLS 85.2, 보통 패치 14.5, register 71.1이고 outlier 패치는 없다.

보통 패치의 지역 정보는 거의 그대로다 (표 5). register가 없을 때 outlier가 아닌 패치의 position prediction top-1 accuracy는 66.3, reconstruction L2는 15.9다. register 4개면 모든 패치가 이 범위에 들고 수치는 65.8과 16.0이다. 그림 5b의 41.7, 18.38과는 실험 설정이 다르므로 같은 숫자로 보면 안 된다.

마지막 층의 평균 어텐션에서 register는 CLS처럼 넓은 영역을 본다. 패치 토큰은 훨씬 국소적이다. register끼리도 차이가 있어서 어떤 것은 가장자리를, 어떤 것은 위쪽을 더 본다 (그림 16). 개별 이미지에서는 서로 다른 물체를 보기도 한다 (그림 9).

dense prediction과 LOST object discovery 숫자는 요약 노트의 표 2, 표 3에 있다. OpenCLIP의 LOST는 register를 넣으면 조금 낮아진다.

## 파인만식 정리

register는 큰 ViT가 어차피 하던 전역 계산에 패치 밖 전용 칸을 내주는 토큰이고, 그 칸이 생기면 패치는 자기 자리 정보를 지킨다.

큰 ViT는 정보가 적은 배경 패치를 내부 계산 자리로 다시 쓰고, 그 패치는 norm이 유난히 크며 자기 자리 정보를 잃는다([[고노름 아티팩트 토큰]]). register는 패치 임베딩 뒤에 CLS처럼 붙이는 학습 가능한 토큰이다. 입력값은 이미지와 무관하고 출력은 버리니, 정보를 보태지도 답을 내지도 않는다. 그런데 학습 내내 이 칸이 있으면 큰 norm과 전역 정보 역할이 register 쪽으로 옮겨 간다. Aircraft linear probing에서 outlier 패치가 73.3으로 하던 일을 register 하나가 71.1로 맡고, outlier 패치는 아예 없어진다. 보통 패치의 위치·복원 수치는 거의 그대로이고, 붙이는 비용은 register 4개에 연산량 2% 미만이다.

### 스스로 묻고 답하기

1. register가 새 정보를 넣어서 효과가 나나? 아니다. 입력은 이미지와 무관하고 출력은 버린다. 모델이 이미 패치 안에서 하던 행동을 패치 밖으로 격리할 뿐이다.
2. CLS 토큰과 무엇이 다른가? 붙이는 방식은 같고 마지막 층에서 넓은 영역을 보는 것도 닮았다 (그림 16). 다른 것은 출력의 쓰임이다. CLS 출력은 이미지 표현으로 쓰고 register 출력은 버린다.
3. register를 넣으면 보통 패치도 좋아지나? 표 5로는 거의 그대로다. register가 없을 때 outlier가 아닌 패치가 66.3과 15.9, register 4개일 때 모든 패치가 65.8과 16.0이다. 바뀐 것은 outlier였던 자리까지 이 범위에 들어왔다는 것이다.

### 아직 막히는 곳

- 출력을 버리는 토큰인데, 학습 중 무엇이 그 계산을 패치 대신 register로 끌어가나? 노트는 옮겨 간다는 결과(그림 15, 표 4)만 보여 준다.
- register마다 가장자리, 위쪽, 서로 다른 물체처럼 보는 곳이 갈리는 이유는 무엇인가?
